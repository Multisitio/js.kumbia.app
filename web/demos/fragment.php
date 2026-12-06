<?php
declare(strict_types=1);

header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function escape(string $value): string
{
	return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

$requestMethod = $_SERVER['REQUEST_METHOD'];
$input = $requestMethod === 'POST' ? $_POST : $_GET;
if (($input['kind'] ?? '') === 'method') {
	$message = $input['message'] ?? '';
	$mode = $input['mode'] ?? '';
	if (!is_string($message) || strlen($message) > 320 || !is_string($mode) || strlen($mode) > 20) {
		http_response_code(400);
		exit;
	}
	echo '<span>', escape($requestMethod), ': ', escape($mode), ' / ', escape($message), '</span>';
	exit;
}

if ($requestMethod === 'POST') {
	$message = $_POST['message'] ?? '';
	if (!is_string($message) || strlen($message) > 320) {
		http_response_code(400);
		exit;
	}
	echo '<span>', escape($message), ' · </span>';
	exit;
}

$kind = $_GET['kind'] ?? '';
switch ($kind) {
	case 'link':
		echo '<strong>Fragment loaded. The page did not reload.</strong>';
		break;
	case 'search':
		$query = $_GET['keywords'] ?? '';
		if (!is_string($query) || strlen($query) > 320) {
			http_response_code(400);
			exit;
		}
		$query = trim($query);
		if ($query === '') {
			echo '<li>Enter a creature name.</li>';
			break;
		}
		$matches = array_filter(['Dragon', 'Goblin', 'Wolf'], fn($name) => stripos($name, $query) !== false);
		foreach ($matches as $name) {
			echo '<li>', escape($name), '</li>';
		}
		if (!$matches) {
			echo '<li>No matching creatures.</li>';
		}
		break;
	case 'remove':
		echo '<span data-dom="remove-id, demo-row" hidden></span><span>Removal marker processed.</span>';
		break;
	default:
		http_response_code(404);
}
