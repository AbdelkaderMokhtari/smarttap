<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Stancl\Tenancy\Database\Concerns\BelongsToTenant;

class Subscription extends Model
{
    use BelongsToTenant;

    protected $fillable = ['tenant_id', 'plan_id', 'status', 'trial_ends_at', 'current_period_ends_at'];

    protected $casts = [
        'trial_ends_at' => 'datetime',
        'current_period_ends_at' => 'datetime',
    ];

    public function isActive(): bool
    {
        return $this->current_period_ends_at !== null
            && $this->current_period_ends_at->isFuture();
    }

    public function plan()
    {
        return $this->belongsTo(Plan::class);
    }
}