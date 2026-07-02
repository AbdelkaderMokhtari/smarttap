<?php

use App\Http\Controllers\Admin\PaymentProofReviewController;
use App\Http\Controllers\Admin\TenantController;
use App\Http\Controllers\DemoRequestController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AdminLoginController;
use App\Http\Controllers\SubscriptionRequestController;

foreach (config('tenancy.central_domains') as $domain) {
    Route::domain($domain)->group(function () {
        Route::get('/', function () {
            return view('welcome');
        });

        Route::post('/admin/login', [AdminLoginController::class, 'login']);
        Route::post('/demo-requests', [DemoRequestController::class, 'store']);
        Route::post('/subscription-requests', [SubscriptionRequestController::class, 'store']);
    });
}

Route::prefix('admin')->middleware(['auth:sanctum', 'is.admin'])->group(function () {
    Route::get('/payment-proofs', [PaymentProofReviewController::class, 'index']);
    Route::post('/payment-proofs/{paymentProof}/approve', [PaymentProofReviewController::class, 'approve']);
    Route::post('/payment-proofs/{paymentProof}/reject', [PaymentProofReviewController::class, 'reject']);

    Route::get('/demo-requests', [DemoRequestController::class, 'index']);
    Route::get('/tenants', [TenantController::class, 'index']);
    Route::post('/tenants', [TenantController::class, 'store']);
        Route::get('/subscription-requests', [SubscriptionRequestController::class, 'index']);
    Route::post('/subscription-requests/{subscriptionRequest}/approve', [SubscriptionRequestController::class, 'approve']);
    Route::post('/subscription-requests/{subscriptionRequest}/reject', [SubscriptionRequestController::class, 'reject']);
});