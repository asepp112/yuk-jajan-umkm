<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'seller_id' => ['sometimes', 'integer', 'exists:sellers,id'],
            'category_id' => ['sometimes', 'integer', 'exists:categories,id'],
            'q' => ['sometimes', 'string', 'max:80'],
        ]);

        $query = Product::with(['seller:id,business_name,seller_type,is_open_today,konek_active', 'category:id,name'])
            ->whereHas('seller', fn ($sq) => $sq->where('verification_status', 'active'));

        if (! empty($validated['seller_id'])) {
            $query->where('seller_id', (int) $validated['seller_id']);
        }
        if (! empty($validated['category_id'])) {
            $query->where('category_id', (int) $validated['category_id']);
        }
        if (! empty($validated['q'])) {
            $query->where('name', 'like', '%' . $validated['q'] . '%');
        }

        return response()->json([
            'data' => $query->latest()->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $seller = $request->user()->seller;
        if (! $seller) {
            return response()->json(['message' => 'Hanya akun pedagang yang dapat menambah produk.'], 403);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'category_id' => ['required', 'exists:categories,id'],
            'price' => ['required', 'integer', 'min:100'],
            'unit' => ['required', 'string', 'max:40'],
            'stock_status' => ['sometimes', 'in:tersedia,habis'],
            'image_url' => ['nullable', 'url', 'max:255'],
        ]);

        $product = $seller->products()->create([
            'category_id' => $validated['category_id'],
            'name' => $validated['name'],
            'price' => $validated['price'],
            'unit' => $validated['unit'],
            'stock_status' => $validated['stock_status'] ?? 'tersedia',
            'image_url' => $validated['image_url'] ?? null,
        ]);

        return response()->json([
            'message' => 'Produk ditambahkan.',
            'data' => $product,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $seller = $request->user()->seller;
        $product = Product::findOrFail($id);

        if (! $seller || $product->seller_id !== $seller->id) {
            return response()->json(['message' => 'Anda tidak berhak mengubah produk ini.'], 403);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'category_id' => ['sometimes', 'exists:categories,id'],
            'price' => ['sometimes', 'integer', 'min:100'],
            'unit' => ['sometimes', 'string', 'max:40'],
            'stock_status' => ['sometimes', 'in:tersedia,habis'],
            'image_url' => ['nullable', 'url', 'max:255'],
        ]);

        $product->update($validated);

        return response()->json([
            'message' => 'Produk diperbarui.',
            'data' => $product->fresh(),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $seller = $request->user()->seller;
        $product = Product::findOrFail($id);

        if (! $seller || $product->seller_id !== $seller->id) {
            return response()->json(['message' => 'Anda tidak berhak menghapus produk ini.'], 403);
        }

        $product->delete();

        return response()->json(['message' => 'Produk dihapus.']);
    }
}
