<?php

namespace App\Http\Controllers;

use App\Models\DemoRequest;
use Illuminate\Http\Request;

class DemoRequestController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'restaurant_name' => 'required|string|max:255',
            'phone' => 'required|string|max:50',
            'email' => 'nullable|email|max:255',
            'message' => 'nullable|string|max:2000',
        ]);

        $demoRequest = DemoRequest::create($validated);

        return response()->json([
            'message' => 'Demo request received. We will contact you soon.',
            'id' => $demoRequest->id,
        ], 201);
    }

    public function index()
    {
        return DemoRequest::latest()->get();
    }
}