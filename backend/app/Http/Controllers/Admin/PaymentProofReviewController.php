<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PaymentProof;
use Illuminate\Http\Request;

class PaymentProofReviewController extends Controller
{
    public function index()
    {
        $proofs = PaymentProof::where('status', 'pending')
            ->with(['tenant', 'subscription.plan'])
            ->latest()
            ->get();

        return response()->json($proofs);
    }

    public function approve(Request $request, PaymentProof $paymentProof)
    {
        $subscription = $paymentProof->subscription;
        $plan = $subscription->plan;

        $days = $plan->billing_cycle === 'yearly' ? 365 : 30;

        $subscription->update([
            'status' => 'active',
            'current_period_ends_at' => now()->addDays($days),
        ]);

        $paymentProof->update([
            'status' => 'approved',
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        return response()->json([
            'message' => 'Payment proof approved. Tenant access extended.',
        ]);
    }

    public function reject(Request $request, PaymentProof $paymentProof)
    {
        $request->validate([
            'rejection_reason' => ['required', 'string', 'max:500'],
        ]);

        $paymentProof->update([
            'status' => 'rejected',
            'rejection_reason' => $request->input('rejection_reason'),
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        $paymentProof->subscription->update(['status' => 'expired']);

        return response()->json([
            'message' => 'Payment proof rejected.',
        ]);
    }
}