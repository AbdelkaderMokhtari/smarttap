import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchMenu, placeOrder, fetchOrderStatus } from './api';
import './App.css';

function getTableTokenFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('table');
}

export default function App() {
  const [tableToken] = useState(getTableTokenFromUrl);
  const [view, setView] = useState('loading'); // loading | menu | cart | tracking | error
  const [menuData, setMenuData] = useState(null);
  const [cart, setCart] = useState({}); // { menuItemId: quantity }
  const [notes, setNotes] = useState('');
  const [order, setOrder] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  const sectionRefs = useRef({});

  useEffect(() => {
    if (!tableToken) {
      setErrorMessage('No table specified. Please scan the QR code on your table.');
      setView('error');
      return;
    }

    fetchMenu(tableToken)
      .then((data) => {
        setMenuData(data);
        setActiveCategory(data.categories?.[0]?.id ?? null);
        setView('menu');
      })
      .catch((err) => {
        setErrorMessage(err.message);
        setView('error');
      });
  }, [tableToken]);

  const addToCart = (menuItemId) => {
    setCart((prev) => ({ ...prev, [menuItemId]: (prev[menuItemId] || 0) + 1 }));
  };

  const updateQuantity = (menuItemId, delta) => {
    setCart((prev) => {
      const next = { ...prev };
      const newQty = (next[menuItemId] || 0) + delta;
      if (newQty <= 0) {
        delete next[menuItemId];
      } else {
        next[menuItemId] = newQty;
      }
      return next;
    });
  };

  const scrollToCategory = (categoryId) => {
    setActiveCategory(categoryId);
    sectionRefs.current[categoryId]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cartItemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  const allMenuItems = (menuData?.categories || []).flatMap((c) => c.menu_items || []);

  const cartTotal = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = allMenuItems.find((m) => m.id === Number(id));
    return sum + (item ? item.price_da * qty : 0);
  }, 0);

  const handlePlaceOrder = async () => {
    const items = Object.entries(cart).map(([menu_item_id, quantity]) => ({
      menu_item_id: Number(menu_item_id),
      quantity,
    }));

    try {
      const result = await placeOrder(tableToken, items, notes);
      setOrder(result);
      setView('tracking');
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const pollStatus = useCallback(() => {
    if (!order) return;
    fetchOrderStatus(order.order_id, tableToken)
      .then((data) => setOrder((prev) => ({ ...prev, ...data })))
      .catch(() => {});
  }, [order, tableToken]);

  useEffect(() => {
    if (view !== 'tracking') return;
    const interval = setInterval(pollStatus, 7000);
    return () => clearInterval(interval);
  }, [view, pollStatus]);

  if (view === 'loading') {
    return <div className="screen-centered">Loading menu...</div>;
  }

  if (view === 'error') {
    return (
      <div className="screen-centered">
        <div className="error-text">{errorMessage}</div>
      </div>
    );
  }

  if (view === 'menu') {
    return (
      <div className="app">
        <header className="app-header">
          <h1>{menuData.table.label}</h1>
        </header>

        {menuData.categories.length > 1 && (
          <nav className="category-nav">
            {menuData.categories.map((category) => (
              <button
                key={category.id}
                className={activeCategory === category.id ? 'active' : ''}
                onClick={() => scrollToCategory(category.id)}
              >
                {category.name}
              </button>
            ))}
          </nav>
        )}

        {menuData.categories.map((category) => (
          <section
            key={category.id}
            className="category-section"
            ref={(el) => (sectionRefs.current[category.id] = el)}
          >
            <h2>{category.name}</h2>
            <div className="menu-item-grid">
              {(category.menu_items || []).map((item) => {
                const qty = cart[item.id] || 0;
                return (
                  <div key={item.id} className="menu-item-row">
                    <div>
                      <div className="menu-item-name">{item.name}</div>
                      {item.description && <div className="menu-item-desc">{item.description}</div>}
                    </div>
                    <div className="menu-item-row-footer">
                      <div className="menu-item-price">{item.price_da} DA</div>
                    </div>
                    {qty === 0 ? (
                      <button onClick={() => addToCart(item.id)}>Add</button>
                    ) : (
                      <div className="qty-controls">
                        <button onClick={() => updateQuantity(item.id, -1)}>−</button>
                        <span>{qty}</span>
                        <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {cartItemCount > 0 && (
          <button className="cart-fab" onClick={() => setView('cart')}>
            <span>View Cart ({cartItemCount})</span>
            <span>{cartTotal} DA</span>
          </button>
        )}
      </div>
    );
  }

  if (view === 'cart') {
    return (
      <div className="app">
        <header className="app-header">
          <button className="back-btn" onClick={() => setView('menu')}>← Back to menu</button>
          <h1>Your Order</h1>
        </header>

        {Object.entries(cart).map(([id, qty]) => {
          const item = allMenuItems.find((m) => m.id === Number(id));
          if (!item) return null;
          return (
            <div key={id} className="cart-row">
              <div>{item.name}</div>
              <div className="qty-controls">
                <button onClick={() => updateQuantity(item.id, -1)}>−</button>
                <span>{qty}</span>
                <button onClick={() => updateQuantity(item.id, 1)}>+</button>
              </div>
              <div className="menu-item-price">{item.price_da * qty} DA</div>
            </div>
          );
        })}

        <textarea
          placeholder="Notes for the kitchen (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="cart-total">Total: {cartTotal} DA</div>

        {errorMessage && (
          <div style={{ margin: '0 20px 16px' }}>
            <div className="error-text">{errorMessage}</div>
          </div>
        )}

        <button
          className="primary-button"
          onClick={handlePlaceOrder}
          disabled={cartItemCount === 0}
        >
          Place Order
        </button>
      </div>
    );
  }

  if (view === 'tracking') {
    return (
      <div className="screen-centered">
        <h1>Order Placed!</h1>
        <p>Order #{order.order_id}</p>
        <p className="status-badge">{order.status}</p>
        <p>Total: {order.total_da} DA</p>
      </div>
    );
  }

  return null;
}