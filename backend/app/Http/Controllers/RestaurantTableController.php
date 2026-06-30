<?php

namespace App\Http\Controllers;

use App\Models\RestaurantTable;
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

    private function withMenuUrl(RestaurantTable $table, $tenant)
    {
        $table->menu_url = "http://{$tenant->id}.smarttab.test/?table={$table->qr_code_token}";

        return $table;
    }
}