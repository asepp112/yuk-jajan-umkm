<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Seller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:24', 'unique:users,phone'],
            'email' => ['nullable', 'email', 'max:160', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'register_as_seller' => ['sometimes', 'boolean'],
            'business_name' => ['required_if:register_as_seller,true', 'string', 'max:120'],
            'seller_type' => ['required_if:register_as_seller,true', 'in:menetap,keliling'],
            'category_id' => ['required_if:register_as_seller,true', 'exists:categories,id'],
            'usual_hours' => ['nullable', 'string', 'max:80'],
            'landmark' => ['nullable', 'string', 'max:160'],
        ]);

        $user = DB::transaction(function () use ($validated) {
            $isSeller = (bool) ($validated['register_as_seller'] ?? false);

            $user = User::create([
                'name' => $validated['name'],
                'phone' => $validated['phone'],
                'email' => $validated['email'] ?? null,
                'password' => Hash::make($validated['password']),
                'role' => $isSeller ? 'seller' : 'buyer',
                'active_mode' => $isSeller ? 'seller' : 'buyer',
                'status' => 'active',
            ]);

            if ($isSeller) {
                $digits = preg_replace('/[^0-9]/', '', $validated['phone']);
                $wa = str_starts_with($digits, '0') ? '62' . substr($digits, 1) : $digits;

                Seller::create([
                    'user_id' => $user->id,
                    'category_id' => $validated['category_id'],
                    'business_name' => $validated['business_name'],
                    'seller_type' => $validated['seller_type'],
                    'phone' => $validated['phone'],
                    'whatsapp' => $wa,
                    'usual_hours' => $validated['usual_hours'] ?? '07:00 - 20:00 WIB',
                    'landmark' => $validated['landmark'] ?? 'Purwokerto',
                    'verification_status' => 'pending',
                ]);
            }

            return $user;
        });

        $token = $user->createToken('yukjajan-mobile')->plainTextToken;

        return response()->json([
            'message' => 'Pendaftaran berhasil.',
            'token' => $token,
            'user' => $user->load('seller'),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'phone' => ['required', 'string', 'max:24'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('phone', $validated['phone'])->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Nomor HP atau kata sandi tidak sesuai.',
            ], 401);
        }

        if ($user->status === 'suspended') {
            return response()->json([
                'message' => 'Akun sedang ditangguhkan oleh admin.',
            ], 403);
        }

        $token = $user->createToken('yukjajan-mobile')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user->load('seller'),
        ]);
    }

    public function switchMode(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'active_mode' => ['required', 'in:buyer,seller'],
        ]);

        $user = $request->user();
        if ($validated['active_mode'] === 'seller' && ! $user->seller) {
            return response()->json([
                'message' => 'Akun belum memiliki profil usaha pedagang.',
            ], 422);
        }

        $user->update(['active_mode' => $validated['active_mode']]);

        return response()->json([
            'active_mode' => $user->active_mode,
            'user' => $user->load('seller'),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Berhasil keluar.']);
    }
}
