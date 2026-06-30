<?php

use App\Http\Controllers\Admin\PaymentProofReviewController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AdminLoginController;

foreach (config('tenancy.central_domains') as $domain) {
    Route::domain($domain)->group(function () {
        Route::get('/', function () {
            return view('welcome');
        });

        Route::post('/admin/login', [AdminLoginController::class, 'login']);
    });
}

Route::prefix('admin')->middleware(['auth:sanctum', 'is.admin'])->group(function () {
    Route::get('/payment-proofs', [PaymentProofReviewController::class, 'index']);
    Route::post('/payment-proofs/{paymentProof}/approve', [PaymentProofReviewController::class, 'approve']);
    Route::post('/payment-proofs/{paymentProof}/reject', [PaymentProofReviewController::class, 'reject']);
});