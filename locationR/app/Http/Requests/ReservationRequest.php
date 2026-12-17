<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReservationRequest extends FormRequest
{
    public function authorize()
    {
        return $this->user() !== null;
    }

    public function rules()
    {
        return [
            'vehicle_id' => 'required|integer|exists:voiteurs,id',
            'starts_at' => 'required|date|after:now', 'ends_at' => 'required|date|after:starts_at',
            'pickup_location' => 'required|string|max:255', 'return_location' => 'required|string|max:255',
            'driver_name' => 'required|string|max:255', 'phone' => 'required|string|max:30|regex:/^[+0-9 ()-]{7,30}$/',
            'driver_age' => 'required|integer|between:21,100',
        ];
    }
}
