<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Favorite;
use App\Models\Product;
use App\Models\Seller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $userId = $request->user()->id;

        $sellerIds = Favorite::where('user_id', $userId)
            ->where('favoritable_type', 'seller')
            ->pluck('favoritable_id');

        $productIds = Favorite::where('user_id', $userId)
            ->where('favoritable_type', 'product')
            ->pluck('favoritable_id');

        $sellers = Seller::with('category')
            ->whereIn('id', $sellerIds)
            ->where('verification_status', 'active')
            ->get();

        $products = Product::with('seller:id,business_name,seller_type,is_open_today,konek_active,last_location_at')
            ->whereIn('id', $productIds)
            ->get();

        return response()->json([
            'favorite_sellers' => $sellers,
            'favorite_products' => $products,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'favoritable_type' => ['required', 'in:seller,product'],
            'favoritable_id' => ['required', 'integer', 'min:1'],
        ]);

        if ($validated['favoritable_type'] === 'seller') {
            Seller::findOrFail($validated['favoritable_id']);
        } else {
            Product::findOrFail($validated['favoritable_id']);
        }

        $favorite = Favorite::firstOrCreate([
            'user_id' => $request->user()->id,
            'favoritable_type' => $validated['favoritable_type'],
            'favoritable_id' => $validated['favoritable_id'],
        ]);

        return response()->json([
            'message' => 'Disimpan ke favorit.',
            'data' => $favorite,
        ], 201);
    }

    public function destroy(Request $request, string $type, int $id): JsonResponse
    {
        if (! in_array($type, ['seller', 'product'], true)) {
            return response()->json(['message' => 'Tipe favorit tidak valid.'], 422);
        }

        Favorite::where('user_id', $request->user()->id)
            ->where('favoritable_type', $type)
            ->where('favoritable_id', $id)
            ->delete();

        return response()->json(['message' => 'Dihapus dari favorit.']);
    }
}
