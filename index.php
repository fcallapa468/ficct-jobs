<?php

use Illuminate\Http\Request;

$basePath = __DIR__.'/_app';

if (!is_dir($basePath)) {
    require __DIR__.'/public/index.php';
    return;
}

define('LARAVEL_START', microtime(true));

if (is_file($maintenance = $basePath.'/storage/framework/maintenance.php')) {
    require $maintenance;
}

require $basePath.'/vendor/autoload.php';

$app = require $basePath.'/bootstrap/app.php';
$app->usePublicPath(__DIR__);
$app->handleRequest(Request::capture());
