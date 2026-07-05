<?php

namespace Database\Seeders;

use App\Models\Plan;
use Illuminate\Database\Seeder;

class PlanMaxTablesSeeder extends Seeder
{
    public function run(): void
    {
        $limits = [
            'trial' => 5,
            'monthly-1' => 8,
            'monthly-2' => 20,
            'monthly-3' => null,
            'yearly-1' => 8,
            'yearly-2' => 20,
            'yearly-3' => null,
            'lifetime' => null,
        ];

        foreach ($limits as $slug => $maxTables) {
            Plan::where('slug', $slug)->update(['max_tables' => $maxTables]);
        }

        $this->command->info('Plan max_tables limits updated.');
    }
}