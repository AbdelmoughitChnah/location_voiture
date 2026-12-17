<?php

namespace App\Providers;

use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {
        //
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {
        Schema::defaultStringLength(191);
        \Illuminate\Auth\Notifications\ResetPassword::createUrlUsing(function ($user, $token) {
            return rtrim(config('rental.frontend_url'), '/').'/reinitialiser/'.$token.'?email='.urlencode($user->email);
        });
    }
}
