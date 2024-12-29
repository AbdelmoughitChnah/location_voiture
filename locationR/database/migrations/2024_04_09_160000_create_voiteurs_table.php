<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateVoiteursTable extends Migration
{
    public function up()
    {
        Schema::create('voiteurs', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('desc');
            $table->string('img');
            $table->string('seats');
            $table->string('brand');
            $table->string('gear');
            $table->string('road');
            $table->string('engine');
            $table->decimal('price');
            $table->tinyInteger('status');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('voiteurs');
    }
}
