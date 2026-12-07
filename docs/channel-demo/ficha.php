<?php
declare(strict_types=1);

// Allow only the local machine. This is a demo, not application authorization.
if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
	http_response_code(403);
	exit;
}

function ficha(?string $estado = null): array
{
	$path = sys_get_temp_dir() . '/kumbia-demo-' . hash('sha256', __DIR__) . '.json';
	$f = fopen($path, 'c+b');
	if (!$f || !flock($f, $estado === null ? LOCK_SH : LOCK_EX)) {
		throw new RuntimeException('Cannot open demo state');
	}
	try {
		$json = stream_get_contents($f);
		$data = $json === '' ? ['estado' => 'Ready', 'revision' => 0]
			: json_decode($json, true, 512, JSON_THROW_ON_ERROR);
		if ($estado !== null && $estado !== $data['estado']) {
			$data = ['estado' => $estado, 'revision' => $data['revision'] + 1];
			$json = json_encode($data, JSON_THROW_ON_ERROR);
			if (!rewind($f) || !ftruncate($f, 0) || fwrite($f, $json) !== strlen($json) || !fflush($f)) {
				throw new RuntimeException('Cannot save demo state');
			}
		}
		return $data;
	} finally {
		fclose($f);
	}
}

function resumen(array $data): string
{
	return '<p>State: <strong>' . htmlspecialchars($data['estado'], ENT_QUOTES, 'UTF-8') . '</strong></p>';
}
