<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SubscriptionRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'plan_type',
        'tier',
        'owner_name',
        'owner_email',
        'owner_password',
        'owner_phone',
        'restaurant_name',
        'num_tables',
        'payment_proof_path',
        'status',
        'admin_note',
        'tenant_domain',
    ];
}