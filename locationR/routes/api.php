<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProductController;
use PharIo\Manifest\AuthorCollectionIterator;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/
// Route::post('rejister',[AuthController::class,'rejister']);
Route::post('register',[AuthController::class,'register']);
Route::post('login',[AuthController::class,'login']);
Route::post('addvoiteur',[ProductController::class,'addvoiteur']);
Route::post('order',[ProductController::class,'order']);
Route::get('list',[ProductController::class,'list']);
Route::get('listorder',[ProductController::class,'listorder']);

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});
