<?php

namespace App\Services;

use App\Models\Reservation;
use App\Models\User;
use App\Models\Voiteur;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReservationService
{
    public function create(User $user, array $data): Reservation
    {
        return DB::transaction(function () use ($user, $data) {
            // Serialize availability checks and inserts for each vehicle.
            $vehicle = Voiteur::whereKey($data['vehicle_id'])->lockForUpdate()->firstOrFail();
            if (! $vehicle->status) {
                throw ValidationException::withMessages(['vehicle_id' => 'Ce véhicule est indisponible.']);
            }
            $start = Carbon::parse($data['starts_at'])->utc();
            $end = Carbon::parse($data['ends_at'])->utc();
            if (app(FleetAvailability::class)->available($vehicle, $start, $end) < 1) {
                throw ValidationException::withMessages(['starts_at' => 'Tous les véhicules de ce modèle sont réservés pour ces dates.']);
            }
            $days = max(1, (int) ceil(($end->getTimestamp() - $start->getTimestamp()) / 86400));

            return Reservation::create(array_merge($data, [
                'user_id' => $user->id, 'starts_at' => $start, 'ends_at' => $end,
                'status' => 'pending', 'days' => $days,
                'daily_rate' => $vehicle->price, 'total' => $days * (float) $vehicle->price,
            ]))->load('vehicle');
        }, 3);
    }

    public function transition(Reservation $reservation, string $status, bool $admin): Reservation
    {
        return DB::transaction(function () use ($reservation, $status, $admin) {
            $reservation = Reservation::whereKey($reservation->id)->lockForUpdate()->firstOrFail();
            $allowed = ['pending' => ['confirmed', 'cancelled'], 'confirmed' => ['completed', 'cancelled']];
            if (! in_array($status, $allowed[$reservation->status] ?? [], true)) {
                throw ValidationException::withMessages(['status' => 'Ce changement de statut est impossible.']);
            }
            if (! $admin && ($status !== 'cancelled' || $reservation->starts_at->isPast())) {
                throw ValidationException::withMessages(['status' => 'Seules les réservations à venir peuvent être annulées.']);
            }
            if ($status === 'confirmed' && $reservation->starts_at->isPast()) {
                throw ValidationException::withMessages(['status' => 'Une réservation passée ne peut plus être confirmée.']);
            }
            if ($status === 'completed' && $reservation->ends_at->isFuture()) {
                throw ValidationException::withMessages(['status' => 'La location ne peut être terminée avant le retour prévu.']);
            }
            $reservation->update(['status' => $status]);

            return $reservation->load('vehicle', 'user:id,name,email');
        }, 3);
    }
}
