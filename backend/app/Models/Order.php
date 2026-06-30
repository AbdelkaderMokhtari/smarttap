<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Stancl\Tenancy\Database\Concerns\BelongsToTenant;

class Order extends Model
{
    use BelongsToTenant;

    protected $fillable = ['tenant_id', 'restaurant_table_id', 'status', 'total_da', 'notes'];

    public function restaurantTable()
    {
        return $this->belongsTo(RestaurantTable::class);
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }
}