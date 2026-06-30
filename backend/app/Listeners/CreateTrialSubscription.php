<?php

namespace App\Listeners;

use App\Models\Plan;
use App\Models\Subscription;
use Stancl\Tenancy\Events\TenantCreated;

class CreateTrialSubscription
{
    public function handle(TenantCreated $event): void
    {
        $tenant = $event->tenant;

        $starterPlan = Plan::where('slug', 'starter')->first();

        Subscription::create([
            'tenant_id' => $tenant->id,
            'plan_id' => $starterPlan->id,
            'status' => 'trial',
            'trial_ends_at' => now()->addDays(7),
            'current_period_ends_at' => now()->addDays(7),
        ]);
    }
}