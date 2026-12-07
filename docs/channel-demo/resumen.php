<?php
require __DIR__ . '/ficha.php';

header('Cache-Control: no-store');
echo resumen(ficha());
