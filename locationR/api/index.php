<?php

require __DIR__.'/../vendor/autoload.php';
require __DIR__.'/../bootstrap/serverless.php';

define('LARAVEL_START', microtime(true));
$storage = initializeServerlessStorage();
$app = require __DIR__.'/../bootstrap/app.php';
$app->useStoragePath($storage);
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$response = $kernel->handle($request = Illuminate\Http\Request::capture());
$response->send();
$kernel->terminate($request, $response);
