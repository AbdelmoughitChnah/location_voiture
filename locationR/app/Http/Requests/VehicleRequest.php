<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class VehicleRequest extends FormRequest
{
    public function authorize()
    {
        return (bool) $this->user()?->is_admin;
    }

    public function rules()
    {
        return [
            'name' => 'required|string|max:255', 'desc' => 'required|string|max:255',
            'img' => ($this->route('vehicle') ? 'nullable' : 'required').'|image|mimes:jpg,jpeg,png,webp|max:5120',
            'seats' => 'required|integer|between:1,9', 'brand' => 'required|string|max:100',
            'gear' => 'required|in:manual,auto', 'road' => 'required|in:oui,non',
            'engine' => 'required|in:diesel,petrol,hybrid,electric',
            'price' => 'required|numeric|min:1|max:999999.99', 'status' => 'required|boolean',
            'quantity' => 'sometimes|required|integer|min:0|max:10000',
        ];
    }
}
