<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'Début',
        'Fin',
        'DébutdeLocation',
        'FindeLocation',
        'Prénom',
        'Nom',
        'Téléphone',
        'Age',
        'Email',
        'ConfirmervotreEmail',
        'Addresse',
        'Ville',
        'Codepostale',
    ];

    protected $dates = [
        'Début',
        "Fin"// Define 'Début' as a date field
    ];

    // Optionally, if you want to customize the table name
    protected $table = 'orders';
}
