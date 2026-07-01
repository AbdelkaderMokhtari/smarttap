<?php

namespace App\Http\Controllers;

use App\Events\OrderPlaced;
use App\Events\OrderStatusUpdated;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Requests\UpdateOrderStatusRequest;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\RestaurantTable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    private const VALID_TRANSITIONS = [
        'pending' => ['preparing'],
        'preparing' => ['ready'],
        'ready' => ['completed'],
        'completed' => [],
    ];

    public function index()
    {
        return Order::with(['restaurantTable', 'orderItems.menuItem'])->latest()->get();
    }

    public function store(StoreOrderRequest $request)
    {
        $tenant = tenant();

        $table = RestaurantTable::find($request->restaurant_table_id);

        if (! $table) {
            return response()->json(['message' => 'Invalid restaurant_table_id for this tenant.'], 422);
        }

        $itemsData = [];
        $totalDa = 0;

        foreach ($request->items as $item) {
            $menuItem = MenuItem::find($item['menu_item_id']);

            if (! $menuItem) {
                return response()->json([
                    'message' => "Invalid menu_item_id {$item['menu_item_id']} for this tenant.",
                ], 422);
            }

            $totalDa += $menuItem->price_da * $item['quantity'];

            $itemsData[] = [
                'menu_item_id' => $menuItem->id,
                'quantity' => $item['quantity'],
                'price_da_at_order_time' => $menuItem->price_da,
            ];
        }

        $order = DB::transaction(function () use ($tenant, $table, $itemsData, $totalDa, $request) {
            $order = Order::create([
                'tenant_id' => $tenant->id,
                'restaurant_table_id' => $table->id,
                'status' => 'pending',
                'total_da' => $totalDa,
                'notes' => $request->notes,
            ]);

            foreach ($itemsData as $itemData) {
                $order->orderItems()->create($itemData);
            }

            return $order;
        });

        broadcast(new OrderPlaced($order));

        return response()->json($order->load('orderItems.menuItem'), 201);
    }

    public function show(Request $request)
    {
        $order = Order::with(['restaurantTable', 'orderItems.menuItem'])
            ->find($request->route('order'));

        if (! $order) {
            return response()->json(['message' => 'Order not found.'], 404);
        }

        return response()->json($order);
    }

    public function updateStatus(UpdateOrderStatusRequest $request)
    {
        $order = Order::find($request->route('order'));

        if (! $order) {
            return response()->json(['message' => 'Order not found.'], 404);
        }

        $newStatus = $request->status;
        $allowedNext = self::VALID_TRANSITIONS[$order->status] ?? [];

        if (! in_array($newStatus, $allowedNext, true)) {
            return response()->json([
                'message' => "Cannot transition order from '{$order->status}' to '{$newStatus}'.",
                'current_status' => $order->status,
                'allowed_next' => $allowedNext,
            ], 422);
        }

        $order->update(['status' => $newStatus]);

        broadcast(new OrderStatusUpdated($order, $newStatus));

        return response()->json($order);
    }
}