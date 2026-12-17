<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_admin')->default(false);
        });
        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->foreignId('vehicle_id')->constrained('voiteurs')->restrictOnDelete();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->string('pickup_location');
            $table->string('return_location');
            $table->string('driver_name');
            $table->string('phone', 30);
            $table->unsignedTinyInteger('driver_age');
            $table->string('status')->default('pending');
            $table->unsignedInteger('days');
            $table->decimal('daily_rate', 10, 2);
            $table->decimal('total', 12, 2);
            $table->timestamps();
            $table->index(['vehicle_id', 'starts_at', 'ends_at']);
        });
        Schema::create('contact_messages', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->string('subject');
            $table->text('message');
            $table->boolean('is_read')->default(false);
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('contact_messages');
        Schema::dropIfExists('reservations');
        Schema::table('users', function (Blueprint $table) {
        $table->dropColumn('is_admin');
        });
    }
};
