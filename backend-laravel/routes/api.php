<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DeviceTokenController;
use App\Http\Controllers\Api\FavoriteController;
use App\Http\Controllers\Api\NearbySellerController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\SellerStatusController;
use Illuminate\Support\Facades\Route;

// Public Auth & Discovery Routes (dengan Rate Limiting)
Route::middleware('throttle:otp-login')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::get('/sellers/nearby', [NearbySellerController::class, 'index']);
Route::get('/sellers/{id}', [NearbySellerController::class, 'show']);
Route::post('/sellers/{id}/wa-click', [NearbySellerController::class, 'trackWaClick'])
    ->middleware('throttle:wa-click');
Route::get('/products', [ProductController::class, 'index']);

// Authenticated Routes (Laravel Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/switch-mode', [AuthController::class, 'switchMode']);

    // Seller Daily Status & Pedagang Konek Live Location
    Route::post('/seller/daily-status', [SellerStatusController::class, 'updateDailyStatus']);
    Route::post('/seller/location/start', [SellerStatusController::class, 'startLocation']);
    Route::post('/seller/location/update', [SellerStatusController::class, 'updateLocation']);
    Route::post('/seller/location/stop', [SellerStatusController::class, 'stopLocation']);

    // Seller Product Management
    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{id}', [ProductController::class, 'update']);
    Route::delete('/products/{id}', [ProductController::class, 'destroy']);

    // Buyer Favorites & Notification Device Token
    Route::get('/favorites', [FavoriteController::class, 'index']);
    Route::post('/favorites', [FavoriteController::class, 'store']);
    Route::delete('/favorites/{type}/{id}', [FavoriteController::class, 'destroy']);

    Route::post('/devices/token', [DeviceTokenController::class, 'store']);
});
