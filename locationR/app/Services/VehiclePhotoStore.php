<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class VehiclePhotoStore
{
    public function store(UploadedFile $photo): string
    {
        if (config('rental.photo_storage') !== 'database') {
            return $photo->store('vehicles', 'public');
        }
        $path = 'uploads/'.Str::uuid().'.'.$photo->guessExtension();
        DB::table('vehicle_images')->insert([
            'path' => $path, 'mime' => $photo->getMimeType(),
            'contents' => base64_encode(file_get_contents($photo->getRealPath())), 'created_at' => now(),
        ]);

        return $path;
    }

    public function response(string $path)
    {
        $headers = ['Cache-Control' => 'public, max-age=3600', 'X-Content-Type-Options' => 'nosniff'];
        if (str_starts_with($path, 'fleet/')) {
            $file = public_path($path);
            abort_unless(is_file($file), 404);

            return response()->file($file, $headers);
        }
        if (str_starts_with($path, 'uploads/')) {
            $photo = DB::table('vehicle_images')->where('path', $path)->first();
            abort_unless($photo, 404);

            return response(base64_decode($photo->contents, true), 200, array_merge($headers, ['Content-Type' => $photo->mime]));
        }
        $file = Storage::disk('public')->path($path);
        abort_unless(is_file($file), 404);

        return response()->file($file, $headers);
    }

    public function delete(string $path): void
    {
        if (str_starts_with($path, 'fleet/')) {
            return;
        }
        if (str_starts_with($path, 'uploads/')) {
            DB::table('vehicle_images')->where('path', $path)->delete();
        } else {
            Storage::disk('public')->delete($path);
        }
    }
}
