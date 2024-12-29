<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->date('Début'); // Change the column type to 'date'
            $table->date('Fin');
            $table->string('DébutdeLocation');
            $table->string('FindeLocation');
            $table->string('Prénom');
            $table->string('Nom');
            $table->string('Téléphone');
            $table->integer('Age');
            $table->string('Email');
            $table->string('ConfirmervotreEmail');
            $table->string('Addresse');
            $table->string('Ville');
            $table->string('Codepostale');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('orders');
    }
};
