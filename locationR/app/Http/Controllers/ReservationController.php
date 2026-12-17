<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReservationRequest;
use App\Models\Reservation;
use App\Services\ReservationService;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    public function index(Request $request)
    {
        $query = Reservation::with('vehicle');
        if ($request->routeIs('admin.reservations*')) {
            $query->with('user:id,name,email');
        } else {
            $query->where('user_id', $request->user()->id);
        }
        $request->validate(['status' => 'nullable|in:pending,confirmed,cancelled,completed']);
        $query->when($request->status, fn ($q, $status) => $q->where('status', $status));

        return $query->latest()->get();
    }

    public function store(ReservationRequest $request, ReservationService $service)
    {
        return response()->json($service->create($request->user(), $request->validated()), 201);
    }

    public function cancel(Request $request, Reservation $reservation, ReservationService $service)
    {
        abort_unless($reservation->user_id === $request->user()->id, 403);

        return $service->transition($reservation, 'cancelled', false);
    }

    public function update(Request $request, Reservation $reservation, ReservationService $service)
    {
        $data = $request->validate(['status' => 'required|in:confirmed,cancelled,completed']);

        return $service->transition($reservation, $data['status'], true);
    }
}
