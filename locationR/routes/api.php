<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PasswordController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\VehicleController;
use App\Http\Middleware\RequireAdmin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('forgot-password', [PasswordController::class, 'forgot'])->middleware('throttle:5,1');
Route::post('reset-password', [PasswordController::class, 'reset'])->middleware('throttle:5,1');
Route::get('vehicles', [VehicleController::class, 'index']);
Route::get('vehicles/{vehicle}', [VehicleController::class, 'show']);
Route::get('vehicles/{vehicle}/image', [VehicleController::class, 'image']);
Route::post('contact', [ContactController::class, 'store'])->middleware('throttle:5,1');
Route::get('list', [VehicleController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('user', fn (Request $request) => $request->user());
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('reservations', [ReservationController::class, 'index']);
    Route::post('reservations', [ReservationController::class, 'store']);
    Route::post('reservations/{reservation}/cancel', [ReservationController::class, 'cancel']);
    Route::post('order', [ReservationController::class, 'store']);

    Route::middleware(RequireAdmin::class)->group(function () {
        Route::post('addvoiteur', [VehicleController::class, 'store']);
        Route::get('listorder', [ReservationController::class, 'index'])->name('admin.reservations.legacy');
        Route::prefix('admin')->group(function () {
            Route::get('dashboard', DashboardController::class);
            Route::get('customers', function () {
                return \App\Models\User::where('is_admin', false)->withCount('reservations')->orderBy('name')->get(['id', 'name', 'email']);
            });
            Route::get('vehicles', [VehicleController::class, 'index'])->name('admin.vehicles');
            Route::post('vehicles', [VehicleController::class, 'store']);
            Route::post('vehicles/{vehicle}', [VehicleController::class, 'update']);
            Route::delete('vehicles/{vehicle}', [VehicleController::class, 'destroy']);
            Route::get('reservations', [ReservationController::class, 'index'])->name('admin.reservations');
            Route::patch('reservations/{reservation}', [ReservationController::class, 'update']);
            Route::get('messages', [ContactController::class, 'index']);
            Route::patch('messages/{message}', [ContactController::class, 'update']);
        });
    });
});
