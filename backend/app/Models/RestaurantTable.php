<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Stancl\Tenancy\Database\Concerns\BelongsToTenant;

class RestaurantTable extends Model
{
    use BelongsToTenant;

    protected $fillable = ['tenant_id', 'label', 'qr_code_token'];
}