<?php

namespace App\Services;

use App\Models\Voiteur;
use Carbon\Carbon;

class FleetAvailability
{
    // Count simultaneous rentals, not all reservations touching a long search.
    // Returns at a given instant free capacity before departures at that instant.
    public function peak(iterable $reservations, Carbon $start): int
    {
        $events = [];
        foreach ($reservations as $reservation) {
            $events[] = [max($start->getTimestamp(), $reservation->starts_at->getTimestamp()), 1];
            $events[] = [$reservation->ends_at->getTimestamp(), -1];
        }
        usort($events, fn ($a, $b) => ($a[0] <=> $b[0]) ?: ($a[1] <=> $b[1]));
        $current = $peak = 0;
        foreach ($events as [$time, $change]) {
            $current += $change;
            $peak = max($peak, $current);
        }

        return $peak;
    }

    public function available(Voiteur $vehicle, Carbon $start, Carbon $end): int
    {
        if (! $vehicle->status) {
            return 0;
        }
        $reservations = $vehicle->relationLoaded('reservations') ? $vehicle->reservations
            : $vehicle->reservations()->occupying()->where('starts_at', '<', $end)->where('ends_at', '>', $start)->get();

        return max(0, $vehicle->quantity - $this->peak($reservations, $start));
    }

    public function futurePeak(Voiteur $vehicle): int
    {
        $now = Carbon::now('UTC');

        return $this->peak($vehicle->reservations()->occupying()->where('ends_at', '>', $now)->get(), $now);
    }
}
