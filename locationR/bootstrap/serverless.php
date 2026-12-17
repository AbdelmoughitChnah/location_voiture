<?php

function initializeServerlessStorage(): string
{
    $storage = sys_get_temp_dir().'/car-dealer-runtime';
    foreach (['logs', 'framework/cache/data', 'framework/sessions', 'framework/views', 'bootstrap'] as $directory) {
        $path = $storage.'/'.$directory;
        if (! is_dir($path) && ! mkdir($path, 0700, true) && ! is_dir($path)) {
            throw new RuntimeException('Cannot initialize runtime storage.');
        }
    }
    foreach ([
        'APP_SERVICES_CACHE' => $storage.'/bootstrap/services.php',
        'APP_PACKAGES_CACHE' => $storage.'/bootstrap/packages.php',
        'VIEW_COMPILED_PATH' => $storage.'/framework/views',
    ] as $name => $value) {
        putenv($name.'='.$value);
        $_ENV[$name] = $value;
        $_SERVER[$name] = $value;
    }

    return $storage;
}
