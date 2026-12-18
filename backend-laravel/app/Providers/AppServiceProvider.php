<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Rate limiting OTP / login & registrasi: maks 5 percobaan per menit per nomor HP + IP
        RateLimiter::for('otp-login', function (Request $request) {
            $phone = preg_replace('/[^0-9+]/', '', (string) $request->input('phone', ''));
            $key = ($phone !== '' ? $phone : 'anon') . '|' . $request->ip();

            return [
                Limit::perMinute(5)->by($key)->response(function () {
                    return response()->json([
                        'message' => 'Terlalu banyak percobaan OTP/login. Tunggu 60 detik sebelum mencoba lagi.',
                    ], 429);
                }),
                Limit::perHour(20)->by($key),
            ];
        });

        // Rate limiting metrik Klik WhatsApp: maks 10 klik per menit per akun/IP + target pedagang
        RateLimiter::for('wa-click', function (Request $request) {
            $actor = $request->user()?->id ?? $request->ip();
            $sellerId = (string) $request->route('id');

            return Limit::perMinute(10)
                ->by("wa-click:{$actor}:{$sellerId}")
                ->response(function () {
                    return response()->json([
                        'message' => 'Batas pencatatan klik WhatsApp tercapai. Silakan coba lagi sebentar.',
                    ], 429);
                });
        });
    }
}
