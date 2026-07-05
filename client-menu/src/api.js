const BASE_URL = 'http://' + window.location.hostname;

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = data?.message || 'Something went wrong. Please try again.';
    throw new Error(message);
  }

  return data;
}

export function fetchMenu(tableToken) {
  return request(`/menu?table=${encodeURIComponent(tableToken)}`);
}

export function placeOrder(tableToken, items, notes) {
  return request('/menu/order', {
    method: 'POST',
    body: JSON.stringify({ table_token: tableToken, items, notes }),
  });
}

export function fetchOrderStatus(orderId, tableToken) {
  return request(`/menu/order/${orderId}?table_token=${encodeURIComponent(tableToken)}`);
}