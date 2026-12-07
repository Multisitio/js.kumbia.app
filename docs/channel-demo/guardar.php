<?php
require __DIR__ . '/ficha.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
	header('Allow: POST');
	http_response_code(405);
	exit;
}
session_start();
$expected = $_SESSION['csrf'] ?? '';
session_write_close();
$token = $_POST['csrf'] ?? '';
if (!$expected || !is_string($token) || !hash_equals($expected, $token)) {
	http_response_code(403);
	exit;
}
$estado = $_POST['estado'] ?? '';
if (!in_array($estado, ['Ready', 'Wounded'], true)) {
	http_response_code(422);
	exit;
}

// The newer revision signals a committed change to eventos.php.
echo resumen(ficha($estado));
