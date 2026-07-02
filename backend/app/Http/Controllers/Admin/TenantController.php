<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use App\Models\Tenant;
use App\Services\TenantProvisioningService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class TenantController extends Controller
{
    public function index()
    {
        return Tenant::with(['domains', 'subscriptions' => function ($query) {
            $query->latest();
        }])->get();
    }

    public function store(Request $request, TenantProvisioningService $provisioning)
    {
        $validated = $request->validate([
            'slug' => 'required|string|alpha_dash|max:50|unique:tenants,id',
            'owner_name' => 'required|string|max:255',
            'owner_email' => 'required|email|max:255',
            'owner_password' => 'required|string|min:8',
            'plan_slug' => 'required|string|exists:plans,slug',
        ]);

        $plan = Plan::where('slug', $validated['plan_slug'])->firstOrFail();
        $trialEnds = Carbon::now()->addDays(14);

        $tenant = $provisioning->provision([
            'slug' => $validated['slug'],
            'owner_name' => $validated['owner_name'],
            'owner_email' => $validated['owner_email'],
            'owner_password_hash' => Hash::make($validated['owner_password']),
            'plan_id' => $plan->id,
            'subscription_status' => 'trial',
            'trial_ends_at' => $trialEnds,
            'current_period_ends_at' => $trialEnds,
        ]);

        return response()->json([
            'message' => 'Tenant created successfully.',
            'tenant_id' => $tenant->id,
            'domain' => $validated['slug'] . '.smarttab.test',
        ], 201);
    }
}