<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Voiteur extends Model
{
    protected $table = 'voiteurs';

    protected $fillable = ['name', 'desc', 'img', 'seats', 'brand', 'gear', 'road', 'engine', 'price', 'status', 'quantity'];

    protected $attributes = ['quantity' => 1];

    protected $casts = ['status' => 'boolean', 'price' => 'decimal:2', 'seats' => 'integer', 'quantity' => 'integer'];

    protected $appends = ['image_url'];

    public function getImageUrlAttribute()
    {
        return '/api/vehicles/'.$this->id.'/image?v='.substr(sha1($this->img), 0, 12);
    }

    public function reservations()
    {
        return $this->hasMany(Reservation::class, 'vehicle_id');
    }
}
