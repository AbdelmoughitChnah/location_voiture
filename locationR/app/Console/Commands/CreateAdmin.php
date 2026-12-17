<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class CreateAdmin extends Command
{
    protected $signature = 'app:create-admin {email} {--name=Administrateur}';

    protected $description = 'Create or promote an administrator; password is entered securely.';

    public function handle()
    {
        $email = $this->argument('email');
        $password = $this->secret('Mot de passe (12 caractères minimum)');
        $validator = Validator::make(['email' => $email, 'password' => $password], [
            'email' => 'required|email', 'password' => 'required|string|min:12',
        ]);
        if ($validator->fails()) {
            $this->error($validator->errors()->first());

            return self::FAILURE;
        }
        $user = User::firstOrNew(['email' => $email]);
        $user->name = $this->option('name');
        $user->password = Hash::make($password);
        $user->is_admin = true;
        $user->save();
        $this->info('Compte administrateur prêt.');

        return self::SUCCESS;
    }
}
