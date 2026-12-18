<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Seller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class NearbySellerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'lat' => ['sometimes', 'numeric', 'between:-90,90'],
            'lng' => ['sometimes', 'numeric', 'between:-180,180'],
            'radius_meters' => ['sometimes', 'integer', 'min:100', 'max:10000'],
            'category_id' => ['sometimes', 'integer', 'exists:categories,id'],
            'q' => ['sometimes', 'string', 'max:80'],
        ]);

        // Default ke Kampus 2 UHB Purwokerto
        $lat = (float) ($validated['lat'] ?? -7.4167);
        $lng = (float) ($validated['lng'] ?? 109.2665);
        $radiusMeters = (int) ($validated['radius_meters'] ?? 3000);

        $haversineSql = '(6371000 * acos(least(1.0, cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude)))))';

        $query = Seller::query()
            ->with(['category', 'products'])
            ->select('sellers.*')
            ->selectRaw("{$haversineSql} AS distance_meters", [$lat, $lng, $lat])
            ->where('verification_status', 'active')
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->having('distance_meters', '<=', $radiusMeters);

        if (! empty($validated['category_id'])) {
            $query->where('category_id', (int) $validated['category_id']);
        }

        if (! empty($validated['q'])) {
            $term = '%' . $validated['q'] . '%';
            $query->where(function ($sub) use ($term) {
                $sub->where('business_name', 'like', $term)
                    ->orWhere('sub_category', 'like', $term)
                    ->orWhereHas('products', function ($pq) use ($term) {
                        $pq->where('name', 'like', $term);
                    });
            });
        }

        $sellers = $query
            ->orderByRaw('CASE WHEN is_open_today = 1 OR konek_active = 1 THEN 0 ELSE 1 END')
            ->orderBy('distance_meters')
            ->get();

        return response()->json([
            'center' => ['lat' => $lat, 'lng' => $lng],
            'radius_meters' => $radiusMeters,
            'data' => $sellers,
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $seller = Seller::with(['category', 'products'])
            ->where('verification_status', 'active')
            ->findOrFail($id);

        return response()->json(['data' => $seller]);
    }

    public function trackWaClick(Request $request, int $id): JsonResponse
    {
        $seller = Seller::where('verification_status', 'active')->findOrFail($id);

        $actor = $request->user()?->id ? 'user_' . $request->user()->id : 'ip_' . sha1((string) $request->ip());
        $dedupKey = "yukjajan:wa_click_dedup:{$seller->id}:{$actor}";

        // Deduplikasi 5 menit agar klik berulang dari perangkat yang sama tidak memanipulasi metrik
        if (Cache::add($dedupKey, 1, now()->addMinutes(5))) {
            $seller->increment('wa_clicks_count');
            $counted = true;
        } else {
            $counted = false;
        }

        return response()->json([
            'counted' => $counted,
            'wa_clicks_count' => $seller->fresh()->wa_clicks_count,
        ]);
    }
}
