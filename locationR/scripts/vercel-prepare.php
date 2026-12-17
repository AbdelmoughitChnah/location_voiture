<?php

require __DIR__.'/../vendor/autoload.php';
require __DIR__.'/../bootstrap/serverless.php';

// Migrations require a direct session; application requests use the pooler.
if ($direct = getenv('DATABASE_URL_UNPOOLED')) {
    putenv('DATABASE_URL='.$direct);
    $_ENV['DATABASE_URL'] = $direct;
    $_SERVER['DATABASE_URL'] = $direct;
}

foreach (['APP_KEY', 'DATABASE_URL', 'FRONTEND_URL'] as $name) {
    if (! getenv($name)) {
        throw new RuntimeException('Missing deployment setting: '.$name);
    }
}
if (! in_array(getenv('DB_CONNECTION'), ['pgsql', 'mysql'], true)) {
    throw new RuntimeException('A durable Postgres or MySQL database is required.');
}
$storage = initializeServerlessStorage();
$app = require __DIR__.'/../bootstrap/app.php';
$app->useStoragePath($storage);
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
foreach (['migrate', 'db:seed'] as $command) {
    if ($kernel->call($command, ['--force' => true]) !== 0) {
        throw new RuntimeException('Deployment database setup failed: '.$command);
    }
    echo $kernel->output();
}
if (getenv('DEPLOY_ADMIN_EMAIL') && getenv('DEPLOY_ADMIN_PASSWORD')) {
    $admin = App\Models\User::firstOrNew(['email' => getenv('DEPLOY_ADMIN_EMAIL')]);
    if (! $admin->exists) {
        $admin->name = 'Administrateur Car Dealer';
        $admin->password = Illuminate\Support\Facades\Hash::make(getenv('DEPLOY_ADMIN_PASSWORD'));
        $admin->is_admin = true;
        $admin->save();
    }
}
echo "Production database and catalog are ready.\n";
