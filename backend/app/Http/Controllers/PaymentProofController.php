<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePaymentProofRequest;
use App\Models\PaymentProof;

class PaymentProofController extends Controller
{
    public function store(StorePaymentProofRequest $request)
{
    $tenant = tenant();
    $subscription = $tenant->activeSubscription();

    if (! $subscription) {
        return response()->json([
            'message' => 'No subscription found for this account. Please contact support.',
        ], 422);
    }

    $path = $request->file('proof_image')->store('payment_proofs', 'public');

    $proof = PaymentProof::create([
        'tenant_id' => $tenant->id,
        'subscription_id' => $subscription->id,
        'amount_da' => $request->amount_da,
        'transaction_date' => $request->transaction_date,
        'proof_image_path' => $path,
        'status' => 'pending',
    ]);

    $subscription->update(['status' => 'pending_payment']);

    return response()->json([
        'message' => 'Payment proof submitted successfully. Our team will review it within 24 hours.',
        'proof_id' => $proof->id,
    ], 201);
}
}