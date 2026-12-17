<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255', 'email' => 'required|email|max:255',
            'subject' => 'required|string|max:255', 'message' => 'required|string|min:10|max:5000',
        ]);
        ContactMessage::create($data);

        return response()->json(['message' => 'Votre message a été transmis à notre équipe.'], 201);
    }

    public function index()
    {
        return ContactMessage::latest()->get();
    }

    public function update(Request $request, ContactMessage $message)
    {
        $data = $request->validate(['is_read' => 'required|boolean']);
        $message->update($data);

        return $message;
    }
}
