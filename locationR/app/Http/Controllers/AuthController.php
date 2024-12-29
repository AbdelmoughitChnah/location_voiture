<?php

namespace App\Http\Controllers;

use App\Models\User;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request){
        $user=new User;
        $user->name=$request->input('name');
        $user->email=$request->input('email');
        $user->password=Hash::make($request->input('password'));
        $user->save();
        return $request->input();
    }
    public function login(Request $request){
        $user = User::where('email', $request->email)->first();
        if(!$user) {
            return ["error" => "User not found"]; // Return an error message if user doesn't exist
        }

        if (!Hash::check($request->password, $user->password)) {
            return ["error" => "Incorrect password"]; // Return an error message if password is incorrect
        }

        return $user;
    }

}
