<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'tier',
        'price_da',
        'billing_cycle',
        'has_live_orders',
        'has_kds',
        'has_multi_table_qr',
        'has_analytics',
        'has_priority_support',
    ];
}