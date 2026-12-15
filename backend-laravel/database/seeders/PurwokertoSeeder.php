<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Favorite;
use App\Models\Product;
use App\Models\Seller;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PurwokertoSeeder extends Seeder
{
    public function run(): void
    {
        $demoPassword = env('SEED_DEMO_PASSWORD', 'yukjajan-local-dev');

        $makanan = Category::firstOrCreate(
            ['slug' => 'makanan'],
            ['name' => 'Makanan', 'description' => 'Bakso, roti & kue, jajanan sore', 'is_active' => true]
        );
        $sayur = Category::firstOrCreate(
            ['slug' => 'sayur'],
            ['name' => 'Sayur', 'description' => 'Sayur segar keliling dan lauk pagi', 'is_active' => true]
        );
        $minuman = Category::firstOrCreate(
            ['slug' => 'minuman'],
            ['name' => 'Minuman', 'description' => 'Es dawet, es teh, minuman dingin', 'is_active' => true]
        );
        $toko = Category::firstOrCreate(
            ['slug' => 'toko'],
            ['name' => 'Toko', 'description' => 'Warung kelontong, sembako, dan apotek', 'is_active' => true]
        );

        // Sample Admin & Buyer (Sekitar Kampus 2 UHB Purwokerto: -7.4167, 109.2665)
        User::firstOrCreate(
            ['phone' => '081100000001'],
            [
                'name' => 'Admin Pilot Purwokerto',
                'email' => 'admin@yukjajan.local',
                'password' => Hash::make($demoPassword),
                'role' => 'admin',
                'active_mode' => 'buyer',
                'status' => 'active',
            ]
        );

        $buyer = User::firstOrCreate(
            ['phone' => '081200000002'],
            [
                'name' => 'Nadia Kusuma',
                'email' => 'nadia@uhb.local',
                'password' => Hash::make($demoPassword),
                'role' => 'buyer',
                'active_mode' => 'buyer',
                'status' => 'active',
            ]
        );

        // 1. Warung Bu Tini (Kelontong, Menetap, BUKA, 250 m)
        $uTini = User::firstOrCreate(
            ['phone' => '081227110045'],
            [
                'name' => 'Ibu Tini Rahayu',
                'password' => Hash::make($demoPassword),
                'role' => 'seller',
                'active_mode' => 'seller',
                'status' => 'active',
            ]
        );
        $buTini = Seller::updateOrCreate(
            ['user_id' => $uTini->id],
            [
                'category_id' => $toko->id,
                'business_name' => 'Warung Bu Tini',
                'sub_category' => 'Kelontong & Sembako',
                'seller_type' => 'menetap',
                'phone' => '081227110045',
                'whatsapp' => '6281227110045',
                'usual_hours' => '06:00 - 21:00 WIB',
                'landmark' => 'Jl. Raden Patah No. 18, Kembaran',
                'latitude' => -7.4152000,
                'longitude' => 109.2648000,
                'is_open_today' => true,
                'konek_active' => false,
                'last_location_at' => Carbon::now()->subMinutes(3),
                'verification_status' => 'active',
            ]
        );
        $beras = Product::updateOrCreate(
            ['seller_id' => $buTini->id, 'name' => 'Beras 5 kg'],
            ['category_id' => $toko->id, 'price' => 68000, 'unit' => 'kantong', 'stock_status' => 'tersedia']
        );
        Product::updateOrCreate(
            ['seller_id' => $buTini->id, 'name' => 'Minyak goreng 1 L'],
            ['category_id' => $toko->id, 'price' => 18000, 'unit' => 'botol', 'stock_status' => 'tersedia']
        );
        Product::updateOrCreate(
            ['seller_id' => $buTini->id, 'name' => 'Telur ayam negeri'],
            ['category_id' => $toko->id, 'price' => 28000, 'unit' => 'kg', 'stock_status' => 'habis']
        );

        // 2. Bakso Mas Budi (Makanan, Keliling, LIVE 20 detik lalu, 300 m)
        $uBudi = User::firstOrCreate(
            ['phone' => '085647882109'],
            [
                'name' => 'Budi Santoso',
                'password' => Hash::make($demoPassword),
                'role' => 'seller',
                'active_mode' => 'seller',
                'status' => 'active',
            ]
        );
        $masBudi = Seller::updateOrCreate(
            ['user_id' => $uBudi->id],
            [
                'category_id' => $makanan->id,
                'business_name' => 'Bakso Mas Budi',
                'sub_category' => 'Bakso Urat & Mie Ayam',
                'seller_type' => 'keliling',
                'phone' => '085647882109',
                'whatsapp' => '6285647882109',
                'usual_hours' => '09:30 - 17:30 WIB',
                'landmark' => 'Gerbang Utama UHB Kampus 2',
                'latitude' => -7.4179000,
                'longitude' => 109.2688000,
                'is_open_today' => true,
                'konek_active' => true,
                'konek_started_at' => Carbon::now()->subMinutes(42),
                'movement_state' => 'moving',
                'last_location_at' => Carbon::now()->subSeconds(20),
                'verification_status' => 'active',
            ]
        );
        $baksoUrat = Product::updateOrCreate(
            ['seller_id' => $masBudi->id, 'name' => 'Bakso urat'],
            ['category_id' => $makanan->id, 'price' => 12000, 'unit' => 'porsi', 'stock_status' => 'tersedia']
        );

        // 3. Roti Pak Joko (Roti & Kue, Keliling, TUTUP, 700 m)
        $uJoko = User::firstOrCreate(
            ['phone' => '082133490011'],
            [
                'name' => 'Joko Susilo',
                'password' => Hash::make($demoPassword),
                'role' => 'seller',
                'active_mode' => 'seller',
                'status' => 'active',
            ]
        );
        $pakJoko = Seller::updateOrCreate(
            ['user_id' => $uJoko->id],
            [
                'category_id' => $makanan->id,
                'business_name' => 'Roti Pak Joko',
                'sub_category' => 'Roti & Kue',
                'seller_type' => 'keliling',
                'phone' => '082133490011',
                'whatsapp' => '6282133490011',
                'usual_hours' => '14:00 - 20:00 WIB',
                'landmark' => 'Taman Kota Kembaran',
                'latitude' => -7.4215000,
                'longitude' => 109.2708000,
                'is_open_today' => false,
                'konek_active' => false,
                'last_location_at' => Carbon::now()->subHours(2),
                'verification_status' => 'active',
            ]
        );
        Product::updateOrCreate(
            ['seller_id' => $pakJoko->id, 'name' => 'Roti sobek'],
            ['category_id' => $makanan->id, 'price' => 5000, 'unit' => 'buah', 'stock_status' => 'habis']
        );
        Product::updateOrCreate(
            ['seller_id' => $pakJoko->id, 'name' => 'Roti coklat'],
            ['category_id' => $makanan->id, 'price' => 4000, 'unit' => 'buah', 'stock_status' => 'habis']
        );

        // 4. Es Dawet Bu Sri (Minuman, Keliling, LOKASI LAMA 25 menit lalu, 450 m)
        $uSri = User::firstOrCreate(
            ['phone' => '085226778901'],
            [
                'name' => 'Sri Wahyuni',
                'password' => Hash::make($demoPassword),
                'role' => 'seller',
                'active_mode' => 'seller',
                'status' => 'active',
            ]
        );
        $buSri = Seller::updateOrCreate(
            ['user_id' => $uSri->id],
            [
                'category_id' => $minuman->id,
                'business_name' => 'Es Dawet Bu Sri',
                'sub_category' => 'Minuman Tradisional',
                'seller_type' => 'keliling',
                'phone' => '085226778901',
                'whatsapp' => '6285226778901',
                'usual_hours' => '10:00 - 16:30 WIB',
                'landmark' => 'Pertigaan Jl. Raya Dukuhwaluh',
                'latitude' => -7.4139000,
                'longitude' => 109.2695000,
                'is_open_today' => true,
                'konek_active' => false,
                'last_location_at' => Carbon::now()->subMinutes(25),
                'verification_status' => 'active',
                'promo_package' => '7_days',
                'promo_headline' => 'Promo Minggu Ini: Es Dawet Bu Sri',
                'promo_subtext' => 'Gratis tambah tape ketan atau nangka untuk mahasiswa UHB sampai Jumat!',
                'promo_expires_at' => Carbon::now()->addDays(5),
            ]
        );
        Product::updateOrCreate(
            ['seller_id' => $buSri->id, 'name' => 'Es dawet ayu gula aren'],
            ['category_id' => $minuman->id, 'price' => 6000, 'unit' => 'gelas', 'stock_status' => 'tersedia']
        );

        // 5. Toko Sembako Pak Hadi (Toko, Menetap, BELUM KONFIRMASI, 600 m)
        $uHadi = User::firstOrCreate(
            ['phone' => '081568903344'],
            [
                'name' => 'Hadi Prayitno',
                'password' => Hash::make($demoPassword),
                'role' => 'seller',
                'active_mode' => 'seller',
                'status' => 'active',
            ]
        );
        $pakHadi = Seller::updateOrCreate(
            ['user_id' => $uHadi->id],
            [
                'category_id' => $toko->id,
                'business_name' => 'Toko Sembako Pak Hadi',
                'sub_category' => 'Toko Sembako & Gas',
                'seller_type' => 'menetap',
                'phone' => '081568903344',
                'whatsapp' => '6281568903344',
                'usual_hours' => '07:00 - 20:30 WIB',
                'landmark' => 'Jl. Sunan Ampel No. 4, Kembaran',
                'latitude' => -7.4202000,
                'longitude' => 109.2625000,
                'is_open_today' => null,
                'konek_active' => false,
                'last_location_at' => Carbon::now()->subHours(1),
                'verification_status' => 'active',
            ]
        );
        Product::updateOrCreate(
            ['seller_id' => $pakHadi->id, 'name' => 'Gula pasir 1 kg'],
            ['category_id' => $toko->id, 'price' => 17500, 'unit' => 'bungkus', 'stock_status' => 'tersedia']
        );

        // 6. Sayur Segar Mbak Yuni (Sayur, Keliling, LIVE)
        $uYuni = User::firstOrCreate(
            ['phone' => '081391445512'],
            [
                'name' => 'Yuni Kartika',
                'password' => Hash::make($demoPassword),
                'role' => 'seller',
                'active_mode' => 'seller',
                'status' => 'active',
            ]
        );
        $mbakYuni = Seller::updateOrCreate(
            ['user_id' => $uYuni->id],
            [
                'category_id' => $sayur->id,
                'business_name' => 'Sayur Segar Mbak Yuni',
                'sub_category' => 'Sayur & Lauk Pagi',
                'seller_type' => 'keliling',
                'phone' => '081391445512',
                'whatsapp' => '6281391445512',
                'usual_hours' => '05:30 - 10:30 WIB',
                'landmark' => 'Gang Kosan Dukuhwaluh Barat',
                'latitude' => -7.4178000,
                'longitude' => 109.2654000,
                'is_open_today' => true,
                'konek_active' => true,
                'konek_started_at' => Carbon::now()->subMinutes(28),
                'movement_state' => 'stopped',
                'last_location_at' => Carbon::now()->subSeconds(45),
                'verification_status' => 'active',
            ]
        );
        Product::updateOrCreate(
            ['seller_id' => $mbakYuni->id, 'name' => 'Bayam segar'],
            ['category_id' => $sayur->id, 'price' => 3000, 'unit' => 'ikat', 'stock_status' => 'tersedia']
        );

        // Initial Buyer Favorites
        Favorite::firstOrCreate([
            'user_id' => $buyer->id,
            'favoritable_type' => 'seller',
            'favoritable_id' => $masBudi->id,
        ]);
        Favorite::firstOrCreate([
            'user_id' => $buyer->id,
            'favoritable_type' => 'product',
            'favoritable_id' => $beras->id,
        ]);
        Favorite::firstOrCreate([
            'user_id' => $buyer->id,
            'favoritable_type' => 'product',
            'favoritable_id' => $baksoUrat->id,
        ]);
    }
}
