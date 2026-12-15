<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DeviceToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DeviceTokenController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string', 'max:255'],
            'platform' => ['required', 'in:android,ios'],
            'radius_meters' => ['sometimes', 'integer', 'in:100,300,500,1000'],
            'filter_mode' => ['sometimes', 'in:favorites,category,all'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'notifications_enabled' => ['sometimes', 'boolean'],
        ]);

        $deviceToken = DeviceToken::updateOrCreate(
            ['token' => $validated['token']],
            [
                'user_id' => $request->user()->id,
                'platform' => $validated['platform'],
                'radius_meters' => $validated['radius_meters'] ?? 300,
                'filter_mode' => $validated['filter_mode'] ?? 'favorites',
                'category_id' => $validated['category_id'] ?? null,
                'notifications_enabled' => $validated['notifications_enabled'] ?? true,
            ]
        );

        return response()->json([
            'message' => 'Token perangkat & pengaturan radius disimpan.',
            'data' => $deviceToken,
        ]);
    }
}
