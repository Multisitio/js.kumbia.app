<?php
require __DIR__ . '/ficha.php';

session_start();
$_SESSION['csrf'] ??= bin2hex(random_bytes(32));
$csrf = $_SESSION['csrf'];
session_write_close();
?>
<!doctype html>
<html lang="en" data-color="yellow">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>Live character sheet</title>
	<link rel="stylesheet" href="https://css.kumbia.app/css/kumbia.min.css">
	<script src="kumbia-@KUMBIA_VERSION@.js" defer></script>
</head>
<body>
	<main>
		<h1>Live character sheet</h1>
		<section id="ficha" data-ch="replace, eventos.php?ch=ficha_42, resumen.php">
			<?= resumen(ficha()) ?>
		</section>
		<form action="guardar.php" method="post" data-ajax="replace, #ficha">
			<input type="hidden" name="csrf" value="<?= htmlspecialchars($csrf, ENT_QUOTES, 'UTF-8') ?>">
			<label><span>State</span>
				<select name="estado">
					<option>Ready</option>
					<option>Wounded</option>
				</select>
			</label>
			<button>Save</button>
		</form>
	</main>
</body>
</html>
