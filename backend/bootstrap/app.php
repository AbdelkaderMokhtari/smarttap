<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        channels: __DIR__.'/../routes/channels.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->alias([
            'subscription.active' => \App\Http\Middleware\EnsureSubscriptionActive::class,
            'is.admin' => \App\Http\Middleware\EnsureIsAdmin::class,
        ]);

        $middleware->validateCsrfTokens(except: [
            '*/payment-proofs',
            'admin/payment-proofs/*',
            '*/login',
            'admin/login',
            '*/categories',
            '*/categories/*',
            '*/menu-items',
            '*/menu-items/*',
            '*/restaurant-tables',
            '*/restaurant-tables/*',
            '*/orders',
            '*/orders/*',
            '*/menu/order',
            '/demo-requests',
            'admin/tenants',
            'subscription-requests',
            'admin/subscription-requests/*/approve',
            'admin/subscription-requests/*/reject',
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();