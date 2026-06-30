<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Stancl\Tenancy\Database\Concerns\BelongsToTenant;

class PaymentProof extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id', 'subscription_id', 'amount_da', 'transaction_date',
        'proof_image_path', 'status', 'rejection_reason', 'reviewed_by', 'reviewed_at',
    ];

    public function subscription()
    {
        return $this->belongsTo(Subscription::class);
    }

    public function tenant()
    {
        return $this->belongsTo(Tenant::class, 'tenant_id', 'id');
    }
}