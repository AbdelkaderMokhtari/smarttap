<?php

namespace App\Http\Controllers;

use App\Models\RestaurantTable;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class RestaurantTableController extends Controller
{
    public function index()
    {
        $tenant = tenant();

        return RestaurantTable::all()->map(function ($table) use ($tenant) {
            return $this->withMenuUrl($table, $tenant);
        });
    }

    public function store(Request $request)
    {
        $request->validate([
            'label' => 'required|string|max:255',
        ]);

        $tenant = tenant();

        $maxTables = $this->getMaxTablesForTenant($tenant->id);

        if (! is_null($maxTables)) {
            $currentCount = RestaurantTable::where('tenant_id', $tenant->id)->count();

            if ($currentCount >= $maxTables) {
                return response()->json([
                    'message' => "You've reached your plan's limit of {$maxTables} tables. Upgrade your plan to add more.",
                ], 422);
            }
        }

        $table = RestaurantTable::create([
            'tenant_id' => $tenant->id,
            'label' => $request->label,
            'qr_code_token' => Str::random(32),
        ]);

        return response()->json($this->withMenuUrl($table, $tenant), 201);
    }

    public function show(Request $request)
    {
        $table = RestaurantTable::find($request->route('restaurant_table'));

        if (! $table) {
            return response()->json(['message' => 'Restaurant table not found.'], 404);
        }

        return $this->withMenuUrl($table, tenant());
    }

    public function update(Request $request)
    {
        $table = RestaurantTable::find($request->route('restaurant_table'));

        if (! $table) {
            return response()->json(['message' => 'Restaurant table not found.'], 404);
        }

        $request->validate([
            'label' => 'required|string|max:255',
        ]);

        // qr_code_token is intentionally never touched here — it must never
        // rotate when a table is renamed, since printed QR codes must stay valid.
        $table->update([
            'label' => $request->label,
        ]);

        return response()->json($this->withMenuUrl($table, tenant()));
    }

    public function destroy(Request $request)
    {
        $table = RestaurantTable::find($request->route('restaurant_table'));

        if (! $table) {
            return response()->json(['message' => 'Restaurant table not found.'], 404);
        }

        $table->delete();

        return response()->json(['message' => 'Restaurant table deleted.']);
    }

    private function getMaxTablesForTenant(string $tenantId): ?int
    {
        $subscription = Subscription::where('current_period_ends_at', '>', now())
            ->latest('current_period_ends_at')
            ->first();

        if (! $subscription || ! $subscription->plan) {
            // No active subscription found — fail safe with a conservative default
            // rather than silently allowing unlimited tables.
            return 5;
        }

        return $subscription->plan->max_tables;
    }

    private function withMenuUrl(RestaurantTable $table, $tenant)
    {
        // In local dev, client-menu runs on its own Vite port (auto-increments
        // between sessions), so the generated link must include it.
        // In production, nginx serves everything on 80/443, so no port is added.
        $devPort = config('app.env') === 'local'
            ? ':' . env('CLIENT_MENU_DEV_PORT', 5173)
            : '';

        $table->menu_url = "http://{$tenant->id}.smarttab.test{$devPort}/?table={$table->qr_code_token}";

        return $table;
    }
}