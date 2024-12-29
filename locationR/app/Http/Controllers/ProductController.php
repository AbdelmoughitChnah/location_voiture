<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Voiteur;
use Illuminate\Http\Request;

class ProductController extends Controller
{




    public function addvoiteur(Request $request)
    {
        $voiteur= new Voiteur;
        $voiteur->name=$request->input('name');
        $voiteur->desc=$request->input('desc');
        $voiteur->img=$request->file('img')->store('voiteurs');
        $voiteur->seats=$request->input('seats');
        $voiteur->brand=$request->input('brand');
        $voiteur->gear=$request->input('gear');
        $voiteur->road=$request->input('road');
        $voiteur->engine=$request->input('engine');
        $voiteur->price=$request->input('price');
        $voiteur->status=$request->input('status');
        $voiteur->save();
        return $request->input();

    }
    public function order(Request $request)
    {
        $validatedData = $request->validate([
            'Début' => 'required|date', // assuming Début is the start date and must be a valid date
            'Fin' => 'required|date',
            'DébutdeLocation' => 'required|string',
            'FindeLocation' => 'required|string',
            'Prénom' => 'required|string',
            'Nom' => 'required|string',
            'Téléphone' => 'required|string',
            'Age' => 'required|integer',
            'Email' => 'required|email',
            'ConfirmervotreEmail' => 'required|email|same:Email',
            'Addresse' => 'required|string',
            'Ville' => 'required|string',
            'Codepostale' => 'required|string',
        ]);

        $order = Order::create($validatedData);

        return response()->json(['message' => 'Order created successfully', 'order' => $order], 201);
    }
    function list(){
        return Voiteur::all();
    }
    function listorder(){
        return Order::all();
    }
}
