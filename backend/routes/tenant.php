<?php

declare(strict_types=1);

use App\Http\Controllers\PaymentProofController;
use Illuminate\Support\Facades\Route;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;
use App\Http\Controllers\Auth\TenantLoginController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\MenuItemController;
use App\Http\Controllers\RestaurantTableController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PublicMenuController;

Route::domain('{tenant}.smarttab.test')->middleware([
    'web',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
])->group(function () {

    // Always reachable, even when subscription is expired/locked
    Route::middleware('auth:sanctum')->post('/payment-proofs', [PaymentProofController::class, 'store']);
    Route::post('/login', [TenantLoginController::class, 'login']);

    // Tenant-owner dashboard: requires login AND an active subscription
    Route::middleware(['auth:sanctum', 'subscription.active'])->group(function () {
        Route::get('/', function () {
            return 'This is your multi-tenant application. The id of the current tenant is ' . tenant('id');
        });

        Route::apiResource('categories', CategoryController::class);
        Route::apiResource('menu-items', MenuItemController::class);
        Route::apiResource('restaurant-tables', RestaurantTableController::class);

        Route::get('/orders', [OrderController::class, 'index']);
        Route::post('/orders', [OrderController::class, 'store']);
        Route::get('/orders/{order}', [OrderController::class, 'show']);
        Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus']);
    });

    // Public customer-facing menu/ordering: no login required,
    // but still gated by an active subscription
    Route::middleware('subscription.active')->group(function () {
        Route::get('/menu', [PublicMenuController::class, 'show'])->middleware('throttle:60,1');
        Route::post('/menu/order', [PublicMenuController::class, 'store'])->middleware('throttle:10,1');
        Route::get('/menu/order/{order}', [PublicMenuController::class, 'status'])->middleware('throttle:30,1');
    });

});