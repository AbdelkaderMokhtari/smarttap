<?php

namespace App\Http\Controllers;

use App\Models\Plan;
use App\Models\SubscriptionRequest;
use App\Models\Tenant;
use App\Services\TenantProvisioningService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class SubscriptionRequestController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'plan_type' => 'required|in:trial,monthly,yearly,lifetime',
            'tier' => 'required_unless:plan_type,trial,lifetime|nullable|integer|in:1,2,3',
            'owner_name' => 'required|string|max:255',
            'owner_email' => 'required|email|max:255',
            'owner_password' => 'required|string|min:8',
            'owner_phone' => 'required|string|max:30',
            'restaurant_name' => 'required|string|max:255',
            'num_tables' => 'required|integer|min:1',
            'payment_proof' => 'required_unless:plan_type,trial|nullable|file|mimes:jpg,jpeg,png,pdf|max:5120',
        ]);

        $path = null;
        if ($request->hasFile('payment_proof')) {
            $path = $request->file('payment_proof')->store('payment-proofs', 'public');
        }

        $subscriptionRequest = SubscriptionRequest::create([
            'plan_type' => $validated['plan_type'],
            'tier' => $validated['tier'] ?? null,
            'owner_name' => $validated['owner_name'],
            'owner_email' => $validated['owner_email'],
            'owner_password' => Hash::make($validated['owner_password']),
            'owner_phone' => $validated['owner_phone'],
            'restaurant_name' => $validated['restaurant_name'],
            'num_tables' => $validated['num_tables'],
            'payment_proof_path' => $path,
            'status' => 'pending',
        ]);

        return response()->json($subscriptionRequest->makeHidden('owner_password'), 201);
    }

    public function index(Request $request)
    {
        $query = SubscriptionRequest::query()->latest();

        if ($request->has('status')) {
            $query->where('status', $request->query('status'));
        }

        return $query->get()->makeHidden('owner_password');
    }

    public function approve(SubscriptionRequest $subscriptionRequest, TenantProvisioningService $provisioning)
    {
        if ($subscriptionRequest->status !== 'pending') {
            return response()->json(['message' => 'This request has already been processed.'], 422);
        }

        $planSlug = in_array($subscriptionRequest->plan_type, ['monthly', 'yearly'])
            ? "{$subscriptionRequest->plan_type}-{$subscriptionRequest->tier}"
            : $subscriptionRequest->plan_type;

        $plan = Plan::where('slug', $planSlug)->firstOrFail();

        $baseSlug = Str::slug($subscriptionRequest->restaurant_name);
        $slug = $baseSlug;
        $suffix = 1;
        while (Tenant::where('id', $slug)->exists()) {
            $slug = $baseSlug . '-' . $suffix;
            $suffix++;
        }

        [$status, $trialEndsAt, $currentPeriodEndsAt] = match ($subscriptionRequest->plan_type) {
            'trial' => ['trial', Carbon::now()->addDays(30), Carbon::now()->addDays(30)],
            'monthly' => ['active', null, Carbon::now()->addMonth()],
            'yearly' => ['active', null, Carbon::now()->addYear()],
            'lifetime' => ['active', null, Carbon::now()->addYears(100)],
        };

        $tenant = $provisioning->provision([
            'slug' => $slug,
            'owner_name' => $subscriptionRequest->owner_name,
            'owner_email' => $subscriptionRequest->owner_email,
            'owner_password_hash' => $subscriptionRequest->owner_password,
            'plan_id' => $plan->id,
            'subscription_status' => $status,
            'trial_ends_at' => $trialEndsAt,
            'current_period_ends_at' => $currentPeriodEndsAt,
        ]);

        $subscriptionRequest->update([
            'status' => 'approved',
            'tenant_domain' => $slug . '.smarttab.test',
        ]);

        return response()->json([
            'message' => 'Subscription request approved, tenant created.',
            'tenant_id' => $tenant->id,
            'domain' => $slug . '.smarttab.test',
        ], 201);
    }

    public function reject(Request $request, SubscriptionRequest $subscriptionRequest)
    {
        if ($subscriptionRequest->status !== 'pending') {
            return response()->json(['message' => 'This request has already been processed.'], 422);
        }

        $validated = $request->validate([
            'admin_note' => 'nullable|string|max:500',
        ]);

        $subscriptionRequest->update([
            'status' => 'rejected',
            'admin_note' => $validated['admin_note'] ?? null,
        ]);

        return response()->json(['message' => 'Subscription request rejected.']);
    }
}