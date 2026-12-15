<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('phone', 24)->unique();
            $table->string('email')->nullable()->unique();
            $table->string('password');
            $table->enum('role', ['buyer', 'seller', 'admin'])->default('buyer');
            $table->enum('active_mode', ['buyer', 'seller'])->default('buyer');
            $table->enum('status', ['active', 'pending', 'suspended'])->default('active');
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('personal_access_tokens', function (Blueprint $table) {
            $table->id();
            $table->morphs('tokenable');
            $table->string('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });

        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 60);
            $table->string('slug', 60)->unique();
            $table->string('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('sellers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->string('business_name', 120);
            $table->string('sub_category', 80)->nullable();
            $table->enum('seller_type', ['menetap', 'keliling'])->default('menetap');
            $table->string('phone', 24);
            $table->string('whatsapp', 24);
            $table->string('usual_hours', 80)->default('07:00 - 20:00 WIB');
            $table->string('landmark', 160)->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->boolean('is_open_today')->nullable(); // null = belum konfirmasi
            $table->boolean('konek_active')->default(false);
            $table->timestamp('konek_started_at')->nullable();
            $table->enum('movement_state', ['moving', 'stopped'])->default('stopped');
            $table->timestamp('last_location_at')->nullable();
            $table->enum('verification_status', ['active', 'pending', 'suspended'])->default('pending');
            $table->enum('promo_package', ['7_days', '30_days'])->nullable();
            $table->string('promo_headline', 140)->nullable();
            $table->string('promo_subtext', 255)->nullable();
            $table->timestamp('promo_expires_at')->nullable();
            $table->timestamps();

            $table->index(['latitude', 'longitude']);
            $table->index(['verification_status', 'seller_type']);
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->string('name', 120);
            $table->unsignedInteger('price');
            $table->string('unit', 40);
            $table->enum('stock_status', ['tersedia', 'habis'])->default('tersedia');
            $table->string('image_url')->nullable();
            $table->timestamps();

            $table->index(['seller_id', 'stock_status']);
        });

        Schema::create('favorites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->enum('favoritable_type', ['seller', 'product']);
            $table->unsignedBigInteger('favoritable_id');
            $table->timestamps();

            $table->unique(['user_id', 'favoritable_type', 'favoritable_id'], 'favorites_unique');
        });

        Schema::create('device_tokens', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('token', 255)->unique();
            $table->enum('platform', ['android', 'ios'])->default('android');
            $table->unsignedInteger('radius_meters')->default(300);
            $table->enum('filter_mode', ['favorites', 'category', 'all'])->default('favorites');
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->boolean('notifications_enabled')->default(true);
            $table->timestamps();
        });

        Schema::create('notification_cooldowns', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('seller_id')->constrained()->cascadeOnDelete();
            $table->timestamp('last_notified_at');
            $table->timestamps();

            $table->unique(['user_id', 'seller_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notification_cooldowns');
        Schema::dropIfExists('device_tokens');
        Schema::dropIfExists('favorites');
        Schema::dropIfExists('products');
        Schema::dropIfExists('sellers');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('personal_access_tokens');
        Schema::dropIfExists('users');
    }
};
