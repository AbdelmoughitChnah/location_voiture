<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use App\Models\Reservation;
use App\Models\User;
use App\Models\Voiteur;

class DashboardController extends Controller
{
    public function __invoke()
    {
        return [
            'vehicles' => (int) Voiteur::sum('quantity'), 'active_vehicles' => (int) Voiteur::where('status', true)->sum('quantity'),
            'models' => Voiteur::count(),
            'customers' => User::where('is_admin', false)->count(),
            'reservations' => Reservation::count(), 'pending' => Reservation::where('status', 'pending')->count(),
            'confirmed_value' => Reservation::whereIn('status', ['confirmed', 'completed'])->sum('total'),
            'unread_messages' => ContactMessage::where('is_read', false)->count(),
            'recent_reservations' => Reservation::with('vehicle', 'user:id,name,email')->latest()->take(5)->get(),
        ];
    }
}
