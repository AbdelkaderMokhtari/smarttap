<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureSubscriptionActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $tenant = tenant();

        if (! $tenant) {
            return $next($request);
        }

        $subscription = $tenant->activeSubscription();

        if (! $subscription || ! $subscription->isActive()) {
            return response()->json([
                'message' => 'Your subscription has expired. Please submit payment proof to reactivate your account.',
                'redirect' => 'billing',
            ], 403);
        }

        return $next($request);
    }
}