<?php

namespace App\Services;

use App\Models\Subscription;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class TenantProvisioningService
{
    public function provision(array $data): Tenant
    {
        return DB::transaction(function () use ($data) {
            $tenant = Tenant::create(['id' => $data['slug']]);

            $tenant->domains()->create([
                'domain' => $data['slug'] . '.smarttab.test',
            ]);

            User::create([
                'tenant_id' => $tenant->id,
                'name' => $data['owner_name'],
                'email' => $data['owner_email'],
                'password' => $data['owner_password_hash'],
            ]);

            Subscription::create([
                'tenant_id' => $tenant->id,
                'plan_id' => $data['plan_id'],
                'status' => $data['subscription_status'],
                'trial_ends_at' => $data['trial_ends_at'] ?? null,
                'current_period_ends_at' => $data['current_period_ends_at'],
            ]);

            return $tenant;
        });
    }
}