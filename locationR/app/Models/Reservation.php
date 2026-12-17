<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reservation extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['starts_at' => 'datetime', 'ends_at' => 'datetime', 'daily_rate' => 'decimal:2', 'total' => 'decimal:2'];

    public function vehicle()
    {
        return $this->belongsTo(Voiteur::class, 'vehicle_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function scopeOccupying($query)
    {
        return $query->whereIn('status', ['pending', 'confirmed']);
    }
}
