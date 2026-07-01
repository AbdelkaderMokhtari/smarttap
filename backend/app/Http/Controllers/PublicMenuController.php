<?php

namespace App\Http\Controllers;

use App\Events\OrderPlaced;
use App\Http\Requests\StorePublicOrderRequest;
use App\Models\Category;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\RestaurantTable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PublicMenuController extends Controller
{
    public function show(Request $request)
    {
        $token = $request->query('table');

        if (! $token) {
            return response()->json(['message' => 'Missing table token.'], 422);
        }

        $table = RestaurantTable::where('qr_code_token', $token)->first();

        if (! $table) {
            return response()->json(['message' => 'Invalid table.'], 404);
        }

        $categories = Category::with(['menuItems' => function ($query) {
            $query->where('is_available', true);
        }])->orderBy('display_order')->get();

        return response()->json([
            'table' => [
                'id' => $table->id,
                'label' => $table->label,
            ],
            'categories' => $categories,
        ]);
    }

    public function store(StorePublicOrderRequest $request)
    {
        $table = RestaurantTable::where('qr_code_token', $request->table_token)->first();

        if (! $table) {
            return response()->json(['message' => 'Invalid table.'], 404);
        }

        $tenant = tenant();
        $itemsData = [];
        $totalDa = 0;

        foreach ($request->items as $item) {
            $menuItem = MenuItem::find($item['menu_item_id']);

            if (! $menuItem) {
                return response()->json([
                    'message' => "Invalid menu_item_id {$item['menu_item_id']}.",
                ], 422);
            }

            if (! $menuItem->is_available) {
                return response()->json([
                    'message' => "'{$menuItem->name}' is currently unavailable.",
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

        return response()->json([
            'order_id' => $order->id,
            'status' => $order->status,
            'total_da' => $order->total_da,
            'table_token' => $table->qr_code_token,
        ], 201);
    }

    public function status(Request $request)
    {
        $order = Order::with(['restaurantTable', 'orderItems.menuItem'])
            ->find($request->route('order'));

        if (! $order) {
            return response()->json(['message' => 'Order not found.'], 404);
        }

        $tableToken = $request->query('table_token');

        if (! $tableToken || $order->restaurantTable->qr_code_token !== $tableToken) {
            return response()->json(['message' => 'Invalid tracking token.'], 403);
        }

        return response()->json([
            'order_id' => $order->id,
            'status' => $order->status,
            'total_da' => $order->total_da,
            'created_at' => $order->created_at,
            'items' => $order->orderItems->map(function ($item) {
                return [
                    'name' => $item->menuItem->name,
                    'quantity' => $item->quantity,
                ];
            }),
        ]);
    }
}