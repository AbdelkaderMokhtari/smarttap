<?php

namespace App\Events;

use App\Models\Order;
use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class OrderPlaced implements ShouldBroadcast
{
    use Dispatchable, SerializesModels;

    public Order $order;

    public function __construct(Order $order)
    {
        $this->order = $order->load(['restaurantTable', 'orderItems.menuItem']);
    }

    public function broadcastOn(): array
    {
        return [
            new Channel('orders.' . $this->order->tenant_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'order.placed';
    }
}