<?php
require __DIR__ . '/ficha.php';

if (($_GET['ch'] ?? '') !== 'ficha_42') {
	http_response_code(404);
	exit;
}

// This local demo needs no session on the stream. If yours does, release
// the session lock after authorizing and before entering the loop.
ini_set('zlib.output_compression', '0');
header('Content-Type: text/event-stream; charset=utf-8');
header('Cache-Control: no-cache, no-transform');
header('X-Accel-Buffering: no');
while (ob_get_level() > 0) {
	if (!ob_end_flush()) break;
}

$last = ficha()['revision'];
$started = $heartbeat = microtime(true);
echo "event: heartbeat\ndata: {}\n\n";
flush();

while (!connection_aborted() && microtime(true) - $started < 20) {
	$revision = ficha()['revision'];
	if ($revision !== $last) {
		$last = $revision;
		echo 'data: ' . json_encode(['revision' => $revision], JSON_THROW_ON_ERROR) . "\n\n";
		flush();
	}
	if (microtime(true) - $heartbeat >= 5) {
		echo "event: heartbeat\ndata: {}\n\n";
		flush();
		$heartbeat = microtime(true);
	}
	usleep(200_000);
}
