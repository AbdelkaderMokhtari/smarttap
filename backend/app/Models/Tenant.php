<?php

namespace App\Models;

use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Stancl\Tenancy\Contracts\TenantWithDatabase;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;

    public static function getCustomColumns(): array
    {
        return [
            'id',
        ];
    }

    public function subscriptions()
    {
        return $this->hasMany(\App\Models\Subscription::class, 'tenant_id');
    }

    public function activeSubscription()
    {
        return $this->subscriptions()->latest()->first();
    }
}