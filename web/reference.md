# KumbiaJS 3.1.0 reference

Applies to [KumbiaJS 3.1.0](https://js.kumbia.app/javascript/kumbia-3.1.0.js).
For older markup, see the [migration guide](https://js.kumbia.app/contents/migration.html).

## Introduction

[Web guide](https://js.kumbia.app/)

Declare browser behavior with HTML attributes. KumbiaJS has no dependencies. KumbiaCSS styles this site, but the JavaScript library also works without it.

### Start in 2 minutes

Use KumbiaJS to add interactive behavior with data attributes. You only need a modern browser and the downloaded script. Save the sample as index.html beside kumbia-3.1.0.js, then open it and press Toggle message. No CSS framework or server is required for this example.

```html
<script src="kumbia-3.1.0.js" defer></script>
<button type="button" data-effect="toggle, #hello">Toggle message</button>
<p id="hello" hidden>Hello, KumbiaJS!</p>
```

### One grammar, small families

Put the operation first, then its arguments. The selector may be omitted where the action targets its own element. If an argument contains a comma, double-quote that field and use single quotes around the HTML attribute. Double a quote inside a quoted field.

### Requirements

Use a modern browser over HTTP or HTTPS. AJAX expects trusted, same-origin HTML fragments. For writes, handle authentication, authorization and CSRF on the server. KumbiaJS is not a sanitizer or a router.

## AJAX

[Web guide](https://js.kumbia.app/contents/ajax.html)

Use replace, append or prepend for trusted server-rendered HTML. The destination goes in data-ajax; the URL stays in native href or action.

### Link: replace

A regular click loads a trusted fragment; modifier clicks and links targeting a new window remain native.

```html
<a href="/demos/fragment.php?kind=link" data-ajax="replace, #ajax-result">Load fragment</a>
<p id="ajax-result" aria-live="polite">Waiting for the fragment.</p>
```

### Form: replace

A valid form submits with POST. The demo only echoes a value; it stores nothing. Try with the field empty, then press Enter.

```html
<form action="/demos/fragment.php" method="post" data-ajax="replace, #replace-result">
	<label>Message <input name="message" maxlength="80" required></label>
	<button type="submit">Replace result</button>
</form>
<p id="replace-result" aria-live="polite">Nothing submitted yet.</p>
```

### Form: native GET and POST

The same form can query with GET or submit with POST. The pressed button can override method, action and encoding. Links and forms sent to another window keep their native behavior.

```html
<form action="/demos/fragment.php?kind=link" method="get" data-ajax="replace, #method-result">
	<label>Message <input name="message" required></label>
	<input type="hidden" name="kind" value="method">
	<button type="submit" name="mode" value="search">Send GET</button>
	<button type="submit" formmethod="post" name="mode" value="save">Send POST</button>
</form>
<p id="method-result" aria-live="polite">Waiting for the form.</p>
```

### Form: append

Append the response after the existing content.

```html
<form action="/demos/fragment.php" method="post" data-ajax="append, #append-result">
	<button type="submit" name="message" value="Appended">Append item</button>
</form>
<p id="append-result" aria-live="polite"><span>First · </span></p>
```

### Form: prepend

Insert the response before the existing content.

```html
<form action="/demos/fragment.php" method="post" data-ajax="prepend, #prepend-result">
	<button type="submit" name="message" value="Prepended">Prepend item</button>
</form>
<p id="prepend-result" aria-live="polite"><span>Last</span></p>
```

### Keep a hidden field

Controls hidden by [hidden] or .hide are omitted without erasing their values. Use data-field="keep" for exceptions. Native type=hidden inputs are still submitted.

```html
<form action="/demos/fragment.php" method="post" data-ajax="replace, #keep-result">
	<label hidden><input name="message" value="Kept" data-field="keep"></label>
	<button type="submit">Send the kept value</button>
</form>
<p id="keep-result" aria-live="polite">Waiting.</p>
```

## Live search

[Web guide](https://js.kumbia.app/contents/live-search.html)

Send input changes to a local endpoint. The current value arrives as keywords, and only the latest request for the result target can update it.

### Search with AJAX

Try dragon, goblin, or wolf. Paste and mobile input also work. The endpoint receives keywords; a late response cannot overwrite the newest query.

```html
<label>Search creatures
	<input type="search" data-ajax="search, #live-result, /demos/fragment.php?kind=search" autocomplete="off">
</label>
<ul id="live-result" aria-live="polite"><li>Enter a creature name.</li></ul>
```

## Select

[Web guide](https://js.kumbia.app/contents/select.html)

Use a select to load a fragment, navigate to a page or display an existing group.

### Load a fragment

Append the selected value as one path segment to the endpoint. Empty options do nothing.

```html
<label>Choose a color
	<select data-ajax="load, #select-result, /demos/choice">
		<option value="">Choose…</option>
		<option value="green.html">Green</option>
		<option value="blue.html">Blue</option>
	</select>
</label>
<p id="select-result" aria-live="polite">No color selected.</p>
```

### Navigate to a page

Append the selected value as one path segment to the base URL. Navigation remains same-origin.

```html
<label>Go to a reference page
	<select data-select="navigate, /contents">
		<option value="">Choose…</option>
		<option value="effects.html">Effects</option>
		<option value="scroll.html">Auto-scroll</option>
	</select>
</label>
```

### Switch visible groups

The selector locates the groups. Only the data-group matching the selected value is shown. Switching keeps any values you typed.

```html
<label>Choose a format
	<select data-select="group, [data-format-example]">
		<option value="table">Board game</option>
		<option value="role">Roleplaying</option>
	</select>
</label>
<label data-format-example data-group="table">Board game <input></label>
<label data-format-example data-group="role" hidden>Roleplaying game <input></label>
```

## Effects

[Web guide](https://js.kumbia.app/contents/effects.html)

Use a CSS selector to choose the target, or omit it to act on the trigger. Visibility uses hidden; animations do not write inline styles.

### Show, hide and toggle

A button controls visibility through the same family.

```html
<p><button type="button" data-effect="show, #effect-target">Show</button>
<button type="button" data-effect="hide, #effect-target">Hide</button>
<button type="button" data-effect="toggle, #effect-target">Toggle</button></p>
<p id="effect-target">The same target for all three buttons.</p>
```

### Fade out and slide down

Fade hides the item after the transition. Slide reveals it. Both respect your reduced-motion setting.

```html
<p><button type="button" data-effect="fade-out, #animation-target">Fade out</button>
<button type="button" data-effect="slide-down, #animation-target">Slide down</button></p>
<p id="animation-target">A short animation, on the same element.</p>
```

## Actions

[Web guide](https://js.kumbia.app/contents/actions.html)

Attach small interactions with data attributes. Prefer a native HTML feature when it already does the job.

### Set and toggle attributes

The same editable field changes visibility without copying its value. This toggle also updates aria-pressed on its button. The framework limits writable attributes; type only switches between password and text on inputs.

```html
<p data-field-group>
	<label for="passphrase">
		<span>Passphrase</span>
		<input id="passphrase" type="password" placeholder=" " autocomplete="current-password">
	</label>
	<button type="button" data-attr="toggle, #passphrase, type, password, text" aria-controls="passphrase" aria-label="Show or hide passphrase" aria-pressed="false"></button>
</p>
<button type="button" data-attr="set, #passphrase, title, Passphrase field">Set field title</button>
```

### Mark the active control

Move aria-current and the active class between matching controls.

```html
<p><button type="button" data-nav-option aria-current="true" data-action="active, [data-nav-option]">First</button>
<button type="button" data-nav-option data-action="active, [data-nav-option]">Second</button></p>
```

### Alert and confirmation

The browser provides the prompts. The confirm guard runs before the action; cancelling leaves the target untouched. This example uses fictional content only.

```html
<p><button type="button" data-action="alert, A native browser alert.">Show an alert</button>
<button type="button" data-guard="confirm, Hide the example?" data-effect="hide, #confirm-target">Confirm hiding</button>
<button type="button" data-effect="show, #confirm-target">Reset</button></p>
<p id="confirm-target">I stay visible if you cancel.</p>
```

### Activate another control

Use a selector that names a genuine, accessible control.

```html
<p><button type="button" data-action="click, #proxy-target">Proxy button</button>
<button type="button" id="proxy-target" data-effect="toggle, #proxy-result">Original button</button></p>
<p id="proxy-result" hidden>Both buttons reach the original action.</p>
```

### Clone and remove

Cloning takes the source selector and the destination, in that order. Do not duplicate unique IDs. Remove accepts a selector, parent, parent parent, or no argument to remove the trigger.

```html
<button type="button" data-dom="clone-append, #clone-source li, #clone-list">Clone an item</button>
<ul id="clone-source" hidden><li>New item <button type="button" data-dom="remove, parent">Remove</button></li></ul>
<ul id="clone-list"><li>Original list entry</li></ul>
```

### Toggle a class

Give the selector first and the class name second. This example uses a class supplied by KumbiaCSS. To target the trigger itself, leave the selector field empty.

```html
<button type="button" data-class="toggle, #class-target, hide">Toggle the hide class</button>
<p id="class-target">Only a class changes.</p>
```

### Copy

Copy literal text, or the href of a link when no value is supplied. After success, kumbia:copy fires. On failure, kumbia:error fires. The project decides whether to show a notice. A secure context is required.

```html
<button type="button" data-action="copy, https://js.kumbia.app/">Copy KumbiaJS link</button>
```

### Share

Open the native share sheet where supported in a secure context. On success kumbia:share fires. Cancellation stays silent; an unsupported share sheet emits kumbia:error without copying.

```html
<button type="button" data-action="share, https://js.kumbia.app/">Share KumbiaJS link</button>
```

## Channels

[Web guide](https://js.kumbia.app/contents/channels.html)

Receive updates instantly with one connection per stream URL. A message signals that the server fragment changed; the HTML comes from a same-origin GET chosen by the page.

### Run the complete demo

Unzip into the document root of a local Apache with PHP 8.1 or later. Open http://localhost/ficha-demo/ in two tabs, change the state and press Save. Both tabs update without reloading. The included JS is 3.1.0. Use a server that can handle concurrent requests and flush SSE; not the single-worker PHP development server.

### 1. Subscribe in index.php

The first URL in data-ch is the SSE stream. The second URL is the HTML fragment to refresh. The editor stays outside the live block.

```php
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
	<link rel="stylesheet" href="https://css.kumbia.app/css/kumbia.min.css?v=26120706">
	<script src="kumbia-3.1.0.js" defer></script>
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
```

### 2. Publish from guardar.php

The POST validates the request. When the state changes, the shared file commits the new state and revision before returning the fragment. In an existing app, publish only after your database commit.

```php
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
```

### 3. Stream from eventos.php

The stream sends a revision notice, never the whole record. The demo checks a file on the server; the browser does not poll. It also emits a named heartbeat and closes after 20 seconds, so the receiver can reconnect and read the current state.

```php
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
```

### 4. Read the fragment from resumen.php

Return only the HTML that belongs in the live block. In production, enforce authorization both here and when subscribing, and keep the save endpoint protected. This demo accepts loopback only; do not expose it through a public proxy.

```php
<?php
require __DIR__ . '/ficha.php';

header('Cache-Control: no-store');
echo resumen(ficha());
```

### Shared state in ficha.php

The demo stores only sample state outside the web root and locks reads and writes. Keep your own data store in an existing app. A PHP-FPM stream holds a worker while connected; check buffering and worker capacity before using this pattern at scale.

```php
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
```

### Replace a fragment

SSE is the default. The fragment is read on connection and reconnection as well as on messages. Choose a read-only container; replace skips editors and emits kumbia:channel-stale. The cancelable kumbia:channel-before-update event lets the app protect other drafts.

```html
<section data-ch="replace, /chat/sse?ch=sheet_42, /sheets/summary/42">Sheet summary</section>
```

### Use WebSocket

Pass ws as the last argument. A relative URL uses WebSocket on this host. Both transports reconnect with bounded backoff. If the server publishes heartbeats, set channelIdleMs through Kumbia.config to a timeout longer than the heartbeat interval: SSE uses a named heartbeat event, WebSocket uses a JSON object with type heartbeat. There is no polling.

```html
<section data-ch="replace, /chat/ws?ch=sheet_42, /sheets/summary/42, ws">Sheet summary</section>
```

### Append items

Incoming JSON must contain a same-origin url matching the declared path. End the declared path with a slash to allow its descendants. No automatic replay: For a chat log, keep the cursor in the app and recover missed items on kumbia:channel-open (detail.reconnected). The event stream carries change notices, not private records. For private data authorize stream subscriptions as well as requests for the fragment. Keep access checks on the server for both the channel and fragments.

```html
<section data-ch="append, /chat/sse?ch=room_42, /messages/42/">Messages</section>
```

## Auto-scroll

[Web guide](https://js.kumbia.app/contents/scroll.html)

Attach data-scroll="follow" to the element that scrolls, not its parent. When entries arrive, the element scrolls to the end.

### data-autoscroll

Watch the log position when messages are added. This demo uses the same cloning action as the Actions page.

```html
<button type="button" data-dom="clone-append, #log-source li, #example-log">Add a log entry</button>
<ul id="log-source" hidden><li>A new message arrived.</li></ul>
<ol id="example-log" data-demo-scroll data-scroll="follow" tabindex="0" aria-label="Example log">
	<li>First entry</li>
	<li>Another entry</li>
	<li>Latest entry</li>
</ol>
```

### Remove an element by ID

Trusted server HTML can include a removal marker. It removes the target by its native id, then removes itself.

```html
<a href="/demos/fragment.php?kind=remove" data-ajax="replace, #remove-mount">Load a removal marker</a>
<p id="demo-row">This row will be removed.</p>
<p id="remove-mount" aria-live="polite">Waiting for the fragment.</p>
```

## JavaScript API

[Web guide](https://js.kumbia.app/contents/api.html)

The bundle also exposes window.Kumbia for use in external scripts.

### Lifecycle and plugins

Kumbia.version identifies the bundle. config(options) updates debug, headers, credentials and cache; use(plugin) calls the plugin with Kumbia, utils and fx. rescan() starts or reuses delegated listeners and looks for auto-scroll and removal markers. destroy() removes those listeners and observers; rescan() can start them again.

```javascript
Kumbia.config({ debug: true });
Kumbia.use(function (kumbia, utils, effects) {
	console.log(kumbia.version, utils.toQuery({ page: 1 }), effects);
});
```

### Helpers

utils exposes toQuery, fetch, buildUrlWithSegment, parseHTML and on. fetch returns HTML unless response: true is set; it accepts signal. on returns an unsubscribe function. parseHTML expects trusted same-origin server templates.

```javascript
const controller = new AbortController();
const response = await Kumbia.utils.fetch("/demos/fragment.php?kind=link", {
	response: true,
	signal: controller.signal
});
```

### Effects, observers and errors

fx exposes show, hide, toggle, fadeOut and slideDown. scroll exposes setup, scan, force and disconnect. Listen for kumbia:error on the destination or an ancestor.

```javascript
document.addEventListener("kumbia:error", function (event) {
	console.error(event.detail);
});
```

### Attribute API

The same attribute operations are available in external JavaScript. get reads, set writes, toggle alternates. The write restrictions are the same as in HTML.

```javascript
const field = document.querySelector("#passphrase");
Kumbia.attr.get(field, "type");
Kumbia.attr.set(field, "type", "password");
Kumbia.attr.toggle(field, "type", "password", "text");
```

## Migration

[Web guide](https://js.kumbia.app/contents/migration.html)

KumbiaJS 3.0 consolidates the behavior of 2.7.0 into shared attribute families. It does not interpret 2.x declarations. Keep existing projects on 2.x until you update both markup and script. The existing /javascript/kumbia.js download still serves 2.6.0; use the versioned download for 3.0.

### AJAX and fields

Use data-ajax with replace, append or prepend on links and forms (links use replace); search on input, load on select. Keep GET and POST native. Use data-field="keep" to keep an otherwise omitted control.

### Effects and actions

Show, hide, toggle and animations now use data-effect. Active, alert, click, copy and share use data-action. Confirm first with data-guard. Classes use data-class; clone and remove use data-dom.

### Selects and dynamic content

Use group or navigate with data-select. Groups use data-group. Auto-scroll uses data-scroll="follow". Deferred removal uses data-dom="remove-id, native-id". No old spellings or aliases are interpreted.
