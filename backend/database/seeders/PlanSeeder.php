<?php

namespace Database\Seeders;

use App\Models\Plan;
use Illuminate\Database\Seeder;

class PlanSeeder extends Seeder
{
    public function run(): void
    {
        Plan::updateOrCreate(
            ['slug' => 'starter'],
            [
                'name' => 'Starter',
                'price_da' => 1800,
                'billing_cycle' => 'monthly',
                'has_live_orders' => false,
                'has_kds' => false,
                'has_multi_table_qr' => false,
                'has_analytics' => false,
                'has_priority_support' => false,
            ]
        );

        Plan::updateOrCreate(
            ['slug' => 'pro'],
            [
                'name' => 'Pro',
                'price_da' => 3000,
                'billing_cycle' => 'monthly',
                'has_live_orders' => true,
                'has_kds' => true,
                'has_multi_table_qr' => false,
                'has_analytics' => false,
                'has_priority_support' => false,
            ]
        );

        Plan::updateOrCreate(
            ['slug' => 'premium'],
            [
                'name' => 'Premium',
                'price_da' => 25000,
                'billing_cycle' => 'yearly',
                'has_live_orders' => true,
                'has_kds' => true,
                'has_multi_table_qr' => true,
                'has_analytics' => true,
                'has_priority_support' => true,
            ]
        );
    }
}