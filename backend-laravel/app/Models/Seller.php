<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Seller extends Model
{
    protected $fillable = [
        'user_id',
        'category_id',
        'business_name',
        'sub_category',
        'seller_type',
        'phone',
        'whatsapp',
        'usual_hours',
        'landmark',
        'latitude',
        'longitude',
        'is_open_today',
        'konek_active',
        'konek_started_at',
        'movement_state',
        'last_location_at',
        'verification_status',
        'promo_package',
        'promo_headline',
        'promo_subtext',
        'promo_expires_at',
    ];

    protected $appends = ['computed_status'];

    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
            'is_open_today' => 'boolean',
            'konek_active' => 'boolean',
            'konek_started_at' => 'datetime',
            'last_location_at' => 'datetime',
            'promo_expires_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function getComputedStatusAttribute(): array
    {
        $secondsAgo = $this->last_location_at
            ? max(0, Carbon::now()->diffInSeconds($this->last_location_at, true))
            : null;

        if ($this->seller_type === 'menetap') {
            if ($this->is_open_today === true) {
                return ['code' => 'BUKA', 'label' => 'BUKA', 'seconds_ago' => $secondsAgo];
            }
            if ($this->is_open_today === false) {
                return ['code' => 'TUTUP', 'label' => 'TUTUP', 'seconds_ago' => $secondsAgo];
            }
            return ['code' => 'BELUM_KONFIRMASI', 'label' => 'BELUM KONFIRMASI', 'seconds_ago' => $secondsAgo];
        }

        // Pedagang keliling
        if ($this->konek_active || $this->is_open_today === true) {
            if ($this->konek_active && $secondsAgo !== null && $secondsAgo <= 120) {
                return ['code' => 'LIVE', 'label' => 'LIVE', 'seconds_ago' => $secondsAgo];
            }
            if ($secondsAgo !== null && $secondsAgo <= 900) {
                return ['code' => 'LOKASI_MULAI_LAMA', 'label' => 'LOKASI MULAI LAMA', 'seconds_ago' => $secondsAgo];
            }
            if ($secondsAgo !== null && $secondsAgo > 900) {
                return ['code' => 'LOKASI_LAMA', 'label' => 'LOKASI LAMA', 'seconds_ago' => $secondsAgo];
            }
            return ['code' => 'BUKA', 'label' => 'BUKA', 'seconds_ago' => $secondsAgo];
        }

        if ($this->is_open_today === false) {
            return ['code' => 'TUTUP', 'label' => 'TUTUP', 'seconds_ago' => $secondsAgo];
        }

        return ['code' => 'BELUM_KONFIRMASI', 'label' => 'BELUM KONFIRMASI', 'seconds_ago' => $secondsAgo];
    }
}
