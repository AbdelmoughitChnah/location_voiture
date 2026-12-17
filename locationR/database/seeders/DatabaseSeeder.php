<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Voiteur;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        $cars = [
            ['Clio 5', 'Renault', 300, 'diesel', 'auto', 'c15f85f5db5aea94bd2c341606a2e3c453ed1c36.jpeg', 5],
            ['Clio 4', 'Renault', 250, 'diesel', 'manual', 'f1c555996a3f125a602e3e0a5ac68bbff949f9a8.jpeg', 5],
            ['T roc black pack', 'Volkswagen', 400, 'diesel', 'auto', 'big_thumb_volkswagen-1.png', 5],
            ['Touareg Volkswagen', 'Volkswagen', 500, 'diesel', 'auto', 'v-touareg-.png', 5],
            ['Volkswagen Golf', 'Volkswagen', 350, 'petrol', 'manual', '25befd3f54ad07de4a5e4bcc7c5e38b73e6d1294.jpeg', 5],
            ['Peugeot 301', 'Peugeot', 200, 'diesel', 'manual', 'location-peugeot-301-casablanca-img-5.avif', 5],
            ['Hyundai i20', 'Hyundai', 280, 'petrol', 'auto', 'big_thumb_location-hyundai-i20.webp', 5],
            ['Accent automatique', 'Hyundai', 180, 'petrol', 'auto', 'big_thumb_3.-Hyundai-Accent-1.png', 5],
            ['Peugeot 208', 'Peugeot', 220, 'petrol', 'manual', 'ecce6b94a31ca8b1970f4619a6139a031d28e55a.jpeg', 5],
            ['Dacia Logan', 'Dacia', 150, 'petrol', 'manual', 'DACIA-LOGAN-NOUVEAU-MODELE-NOIR.jpg', 5],
            ['Dacia Logan automatique', 'Dacia', 170, 'petrol', 'auto', 'DACIA-LOGAN-NOUVEAU-MODELE-NOIR.jpg', 5],
            ['Dacia Lodgy', 'Dacia', 300, 'diesel', 'manual', 'ldogy-e1691834444543.png', 7],
            ['Dacia Duster automatique', 'Dacia', 320, 'diesel', 'auto', '105c14a93bd79c33574d52f51ec56f393a11b7b7.jpeg', 5],
        ];
        foreach ($cars as [$name, $brand, $price, $engine, $gear, $image, $seats]) {
            Voiteur::firstOrCreate(['name' => $name], [
                'brand' => $brand, 'price' => $price, 'engine' => $engine, 'gear' => $gear,
                'img' => 'fleet/'.$image, 'seats' => $seats, 'road' => 'oui', 'status' => true,
                'desc' => $name.' : une voiture confortable pour vos déplacements à Marrakech et partout au Maroc.',
            ]);
        }
        if (app()->environment('local') && env('LOCAL_ADMIN_EMAIL') && env('LOCAL_ADMIN_PASSWORD')) {
            $admin = User::firstOrNew(['email' => env('LOCAL_ADMIN_EMAIL')]);
            if (! $admin->exists) {
                $admin->name = 'Administrateur Car Dealer';
                $admin->password = Hash::make(env('LOCAL_ADMIN_PASSWORD'));
                $admin->is_admin = true;
                $admin->save();
            }
        }
    }
}
