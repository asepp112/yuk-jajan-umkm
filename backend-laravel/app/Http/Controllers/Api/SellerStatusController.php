<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DeviceToken;
use App\Models\Favorite;
use App\Models\Seller;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SellerStatusController extends Controller
{
    public function updateDailyStatus(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'is_open_today' => ['required', 'boolean'],
        ]);

        $seller = $request->user()->seller;
        if (! $seller) {
            return response()->json(['message' => 'Profil pedagang tidak ditemukan.'], 404);
        }

        $isOpen = (bool) $validated['is_open_today'];
        $seller->update([
            'is_open_today' => $isOpen,
            'konek_active' => $isOpen ? $seller->konek_active : false,
            'konek_started_at' => $isOpen ? $seller->konek_started_at : null,
            'last_location_at' => Carbon::now(),
        ]);

        return response()->json([
            'message' => $isOpen ? 'Jualan hari ini aktif.' : 'Jualan hari ini ditutup.',
            'seller' => $seller->fresh(),
        ]);
    }

    public function startLocation(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'movement_state' => ['sometimes', 'in:moving,stopped'],
        ]);

        $seller = $request->user()->seller;
        if (! $seller) {
            return response()->json(['message' => 'Profil pedagang tidak ditemukan.'], 404);
        }

        $seller->update([
            'is_open_today' => true,
            'konek_active' => true,
            'konek_started_at' => Carbon::now(),
            'movement_state' => $validated['movement_state'] ?? 'moving',
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'last_location_at' => Carbon::now(),
        ]);

        $notifiedBuyers = $this->dispatchProximityAlerts($seller);

        return response()->json([
            'message' => 'Pedagang Konek dimulai.',
            'seller' => $seller->fresh(),
            'notified_buyers_count' => $notifiedBuyers,
        ]);
    }

    public function updateLocation(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'movement_state' => ['sometimes', 'in:moving,stopped'],
        ]);

        $seller = $request->user()->seller;
        if (! $seller) {
            return response()->json(['message' => 'Profil pedagang tidak ditemukan.'], 404);
        }

        if (! $seller->konek_active) {
            return response()->json([
                'message' => 'Sesi Pedagang Konek belum dimulai.',
            ], 409);
        }

        // Privasi & efisiensi: hanya menyimpan posisi terbaru (tanpa riwayat jejak rute)
        $seller->update([
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'movement_state' => $validated['movement_state'] ?? $seller->movement_state,
            'last_location_at' => Carbon::now(),
        ]);

        $notifiedBuyers = $this->dispatchProximityAlerts($seller);

        return response()->json([
            'message' => 'Lokasi terbaru diperbarui.',
            'seller' => $seller->fresh(),
            'notified_buyers_count' => $notifiedBuyers,
        ]);
    }

    public function stopLocation(Request $request): JsonResponse
    {
        $seller = $request->user()->seller;
        if (! $seller) {
            return response()->json(['message' => 'Profil pedagang tidak ditemukan.'], 404);
        }

        $seller->update([
            'konek_active' => false,
            'konek_started_at' => null,
            'movement_state' => 'stopped',
            'last_location_at' => Carbon::now(),
        ]);

        return response()->json([
            'message' => 'Berbagi lokasi dihentikan.',
            'seller' => $seller->fresh(),
        ]);
    }

    /**
     * Evaluates buyer notification eligibility with 60-minute anti-spam cooldown.
     */
    private function dispatchProximityAlerts(Seller $seller): int
    {
        if ($seller->verification_status !== 'active') {
            return 0;
        }

        $favoritedUserIds = Favorite::where('favoritable_type', 'seller')
            ->where('favoritable_id', $seller->id)
            ->pluck('user_id');

        $tokens = DeviceToken::where('notifications_enabled', true)
            ->where(function ($query) use ($favoritedUserIds, $seller) {
                $query->where('filter_mode', 'all')
                    ->orWhere(function ($q) use ($favoritedUserIds) {
                        $q->where('filter_mode', 'favorites')
                            ->whereIn('user_id', $favoritedUserIds);
                    })
                    ->orWhere(function ($q) use ($seller) {
                        $q->where('filter_mode', 'category')
                            ->where('category_id', $seller->category_id);
                    });
            })
            ->get();

        $cutoff = Carbon::now()->subMinutes(60);
        $dispatched = 0;

        foreach ($tokens as $deviceToken) {
            $recentCooldown = DB::table('notification_cooldowns')
                ->where('user_id', $deviceToken->user_id)
                ->where('seller_id', $seller->id)
                ->where('last_notified_at', '>', $cutoff)
                ->exists();

            if ($recentCooldown) {
                continue;
            }

            DB::table('notification_cooldowns')->updateOrInsert(
                ['user_id' => $deviceToken->user_id, 'seller_id' => $seller->id],
                ['last_notified_at' => Carbon::now(), 'updated_at' => Carbon::now(), 'created_at' => Carbon::now()]
            );

            // Queue FCM push notification job here using config('services.fcm.key')
            $dispatched++;
        }

        return $dispatched;
    }
}
