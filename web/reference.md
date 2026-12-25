# KumbiaJS 3.3.0 reference

Applies to [KumbiaJS 3.3.0](https://js.kumbia.app/javascript/kumbia-3.3.0.js).
For older markup, see the [migration guide](https://js.kumbia.app/contents/migration.html).
See [what changed](https://js.kumbia.app/changelog.md) across the published releases.

## Introduction

[Web guide](https://js.kumbia.app/)

Declare browser behavior with HTML attributes. KumbiaJS has no dependencies. KumbiaCSS styles this site, but the JavaScript library also works without it.

### Start in 2 minutes

Use KumbiaJS to add interactive behavior with data attributes. You only need a modern browser and the downloaded script. Save the sample as index.html beside kumbia-3.3.0.js, then open it and press Toggle message. No CSS framework or server is required for this example.

```html
<script src="kumbia-3.3.0.js" defer></script>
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

## Files

[Web guide](https://js.kumbia.app/contents/files.html)

Choose or drop local attachments, preview them and remove them before submitting a native form.

### Choose or drop

Try selecting an image or dragging it over this group. Nothing is uploaded.

```html
<section data-files="pick, 3, 5" aria-label="Attachments">
	<ul hidden></ul>
	<label>Choose or drop files <input type="file" name="files[]" accept="image/*,video/*" multiple></label>
	<output aria-live="polite" hidden></output>
</section>
```

## Local filter

[Web guide](https://js.kumbia.app/contents/filter.html)

Filter only the rows already in the page, without AJAX. Use Live search for requests on every input change.

### Filter as you type

Type cafe without the accent, or paste Dragonbane. Clearing the field restores the matching set.

```html
<label>
	<span>Filter games</span>
	<input type="search" data-filter="text, #local-games > li, strong" placeholder="Type a title" autocomplete="off">
</label>
<ul id="local-games">
	<li><strong>Café International</strong> · Board game</li>
	<li><strong>Dragonbane</strong> · Role-playing game</li>
	<li><strong>HeroQuest</strong> · Board game</li>
</ul>
```

### Use Enter for a full search

Use minlength to start filtering only after enough characters. With novalidate, Enter can still submit a shorter query to the server.

```html
<form action="/games" method="get" novalidate>
	<label>Search games <input type="search" name="q" minlength="3" data-filter="text, #games > li"></label>
	<button type="submit">Search</button>
</form>
<ul id="games"><li>Dragonbane</li><li>HeroQuest</li></ul>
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

Choose a button. KumbiaJS marks it current; KumbiaCSS highlights the selected action.

```html
<section>
	<button type="button" aria-current="true" data-action="active">First</button>
	<button type="button" data-action="active">Second</button>
</section>
```

### Alert and confirmation

The browser provides the prompts. The confirm guard runs before the action; cancelling leaves the target untouched. This example uses fictional content only.

```html
<p>
	<button type="button" data-action="alert, A native browser alert.">Show an alert</button>
	<button type="button" data-guard="confirm, Hide the example?" data-effect="hide, #confirm-target">Confirm hiding</button>
	<button type="button" data-effect="show, #confirm-target">Reset</button>
</p>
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

Unzip into the document root of a local Apache with PHP 8.1 or later. Open http://localhost/ficha-demo/ in two tabs, change the state and press Save. Both tabs update without reloading. The ZIP includes KumbiaJS 3.3.0. After the stream closes, both tabs reconnect and recover the latest state. Use a server that can handle concurrent requests and flush SSE; not the single-worker PHP development server.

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
	<link rel="stylesheet" href="https://css.kumbia.app/css/kumbia.min.css">
	<script src="kumbia-3.3.0.js" defer></script>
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
<ul id="log-source" hidden>
	<li>A new message arrived.</li>
</ul>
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

Kumbia.version is the bundle version (the string 3.3.0 in this release). config(options) updates debug, channelIdleMs, headers, credentials and cache. Configuration updates are shallow: omitted options keep their values and supplying headers replaces the configured header set. use(plugin) calls a function immediately with Kumbia, utils and fx; its return value is ignored, non-functions are ignored, and synchronous exceptions propagate. config(), use() and rescan() return Kumbia for chaining. rescan() scans auto-scroll containers, removal markers and channels without duplicating active bindings. destroy() returns undefined, removes the shared listeners and mutation observer, disconnects auto-scroll and stops channels. It does not reset configuration or cancel ordinary AJAX already in flight. It is not a cancellation API for effects already started; an auto-scroll frame already queued may run once. To restart, call rescan().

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

KumbiaJS 3 introduced shared attribute families and does not interpret 2.x declarations. For new or migrated projects, use the versioned KumbiaJS 3.3.0 download on the home page. The unversioned /javascript/kumbia.js is kept for compatibility and still serves 2.6.0. Update both the markup and the script when migrating.

### AJAX and fields

Use data-ajax with replace, append or prepend on links and forms (links use replace); search on input, load on select. Keep GET and POST native. Use data-field="keep" to keep an otherwise omitted control.

### Effects and actions

Show, hide, toggle and animations now use data-effect. Active, alert, click, copy and share use data-action. Confirm first with data-guard. Classes use data-class; clone and remove use data-dom.

### Selects and dynamic content

Use group or navigate with data-select. Groups use data-group. Auto-scroll uses data-scroll="follow". Deferred removal uses data-dom="remove-id, native-id". No old spellings or aliases are interpreted.

## data-ajax: replace

[Web reference](https://js.kumbia.app/contents/data-ajax-replace.html)

Load a fragment into an existing element without reloading the page.

```html
data-ajax="replace, selector"
```

**Parameters:** selector: target CSS selector. Set the request URL in href or form action.

**Result:** Replaces the target’s contents. Links keep standard modified clicks; forms retain native validation.

**Errors and notes:** Only use trusted, same-origin HTML. Protect writes on the server.

### Examples

#### Link: replace

A regular click loads a trusted fragment; modifier clicks and links targeting a new window remain native.

```html
<a href="/demos/fragment.php?kind=link" data-ajax="replace, #ajax-result">Load fragment</a>
<p id="ajax-result" aria-live="polite">Waiting for the fragment.</p>
```

#### Form: replace

A valid form submits with POST. The demo only echoes a value; it stores nothing. Try with the field empty, then press Enter.

```html
<form action="/demos/fragment.php" method="post" data-ajax="replace, #replace-result">
	<label>Message <input name="message" maxlength="80" required></label>
	<button type="submit">Replace result</button>
</form>
<p id="replace-result" aria-live="polite">Nothing submitted yet.</p>
```

#### Form: native GET and POST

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

**See also:** [data-ajax: append](https://js.kumbia.app/contents/data-ajax-append.html)

## data-ajax: append

[Web reference](https://js.kumbia.app/contents/data-ajax-append.html)

Submit a form and put the response after existing content.

```html
data-ajax="append, selector"
```

**Parameters:** selector: destination. The form’s action and method define the request.

**Result:** Inserts the fragment as the last child of the target.

**Errors and notes:** This mode handles forms, not links. Avoid duplicate IDs in the response.

### Examples

```html
<form action="/demos/fragment.php" method="post" data-ajax="append, #append-result">
	<button type="submit" name="message" value="Appended">Append item</button>
</form>
<p id="append-result" aria-live="polite"><span>First · </span></p>
```

**See also:** [data-ajax: replace](https://js.kumbia.app/contents/data-ajax-replace.html), [data-ajax: prepend](https://js.kumbia.app/contents/data-ajax-prepend.html)

## data-ajax: prepend

[Web reference](https://js.kumbia.app/contents/data-ajax-prepend.html)

Submit a form and put the response before existing content.

```html
data-ajax="prepend, selector"
```

**Parameters:** selector: destination. The form’s action and method define the request.

**Result:** Inserts the fragment as the first child of the target.

**Errors and notes:** This mode handles forms, not links. Avoid duplicate IDs in the response.

### Examples

```html
<form action="/demos/fragment.php" method="post" data-ajax="prepend, #prepend-result">
	<button type="submit" name="message" value="Prepended">Prepend item</button>
</form>
<p id="prepend-result" aria-live="polite"><span>Last</span></p>
```

**See also:** [data-ajax: append](https://js.kumbia.app/contents/data-ajax-append.html), [data-field: keep](https://js.kumbia.app/contents/data-field-keep.html)

## data-field: keep

[Web reference](https://js.kumbia.app/contents/data-field-keep.html)

Include a visually hidden control in a KumbiaJS form submission.

```html
data-field="keep"
```

**Parameters:** Put the attribute on an otherwise successful input, textarea or select.

**Result:** Keeps the value in FormData even under hidden or .hide.

**Errors and notes:** It does not override disabled, unnamed or unchecked controls. Native hidden inputs already submit.

### Examples

```html
<form action="/demos/fragment.php" method="post" data-ajax="replace, #keep-result">
	<label hidden><input name="message" value="Kept" data-field="keep"></label>
	<button type="submit">Send the kept value</button>
</form>
<p id="keep-result" aria-live="polite">Waiting.</p>
```

**See also:** [data-ajax: prepend](https://js.kumbia.app/contents/data-ajax-prepend.html), [data-ajax: search](https://js.kumbia.app/contents/data-ajax-search.html)

## data-ajax: search

[Web reference](https://js.kumbia.app/contents/data-ajax-search.html)

Send the search text as the user types.

```html
data-ajax="search, selector, url"
```

**Parameters:** selector: results container. url: same-origin endpoint receiving keywords.

**Result:** Replaces the results with the latest response; older requests cannot overwrite it.

**Errors and notes:** Return trusted HTML. The input event also covers paste.

### Examples

```html
<label>Search creatures
	<input type="search" data-ajax="search, #live-result, /demos/fragment.php?kind=search" autocomplete="off">
</label>
<ul id="live-result" aria-live="polite"><li>Enter a creature name.</li></ul>
```

**See also:** [data-field: keep](https://js.kumbia.app/contents/data-field-keep.html), [data-files: pick](https://js.kumbia.app/contents/data-files-pick.html)

## data-files: pick

[Web reference](https://js.kumbia.app/contents/data-files-pick.html)

Collect local files from the picker or by dropping them, without sending a request.

```html
data-files="pick, count, size[, videoSize]"
```

**Parameters:** count: maximum number of files. size: maximum MiB per file; optional videoSize overrides it for video. Put a native file input inside a direct label and a direct ul for previews. Add a direct output for errors.

**Result:** Updates the native FileList. A file can be removed with its ×, and the same field works with multipart forms. Sets data-dragging only while a file is over the group.

**Errors and notes:** Use multiple to accumulate files. A direct hidden input can flag removal of a saved preview (the value is set to 1); a hidden direct button can supply an accessible, localized remove button. File conversion and authoritative validation belong on the server.

### Examples

```html
<section data-files="pick, 3, 5" aria-label="Attachments">
	<ul hidden></ul>
	<label>Choose or drop files <input type="file" name="files[]" accept="image/*,video/*" multiple></label>
	<output aria-live="polite" hidden></output>
</section>
```

**See also:** [data-ajax: search](https://js.kumbia.app/contents/data-ajax-search.html), [data-filter: text](https://js.kumbia.app/contents/data-filter-text.html)

## data-filter: text

[Web reference](https://js.kumbia.app/contents/data-filter-text.html)

Filter existing results as the user types, with no request to the server.

```html
data-filter="text, rows[, field]"
```

**Parameters:** rows: CSS selector for result rows. field: optional selector within each row, for example h2 to search titles only. Without it, search the row’s full text.

**Result:** Hides non-matching rows and restores them as the query changes. Emits kumbia:filter with detail.query, detail.matches and detail.active. An empty query or one shorter than the input’s minlength restores rows hidden by this filter.

**Errors and notes:** Matches substrings without distinguishing case or accents. Rows already hidden are left alone. Newly inserted inputs work without reinitialization. Enter keeps native form behavior. This is not an access control.

### Examples

#### Filter as you type

Type cafe without the accent, or paste Dragonbane. Clearing the field restores the matching set.

```html
<label>
	<span>Filter games</span>
	<input type="search" data-filter="text, #local-games > li, strong" placeholder="Type a title" autocomplete="off">
</label>
<ul id="local-games">
	<li><strong>Café International</strong> · Board game</li>
	<li><strong>Dragonbane</strong> · Role-playing game</li>
	<li><strong>HeroQuest</strong> · Board game</li>
</ul>
```

#### Use Enter for a full search

Use minlength to start filtering only after enough characters. With novalidate, Enter can still submit a shorter query to the server.

```html
<form action="/games" method="get" novalidate>
	<label>Search games <input type="search" name="q" minlength="3" data-filter="text, #games > li"></label>
	<button type="submit">Search</button>
</form>
<ul id="games"><li>Dragonbane</li><li>HeroQuest</li></ul>
```

**See also:** [data-files: pick](https://js.kumbia.app/contents/data-files-pick.html), [data-ajax: load](https://js.kumbia.app/contents/data-ajax-load.html)

## data-ajax: load

[Web reference](https://js.kumbia.app/contents/data-ajax-load.html)

Load a fragment when a select changes.

```html
data-ajax="load, selector, base"
```

**Parameters:** selector: target. base: endpoint to which the option value is added as one path segment.

**Result:** Replaces the target with the response. An empty value does nothing.

**Errors and notes:** Use a same-origin URL and trusted server HTML.

### Examples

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

**See also:** [data-filter: text](https://js.kumbia.app/contents/data-filter-text.html), [data-select: navigate](https://js.kumbia.app/contents/data-select-navigate.html)

## data-select: navigate

[Web reference](https://js.kumbia.app/contents/data-select-navigate.html)

Navigate using the selected option.

```html
data-select="navigate, base"
```

**Parameters:** base: base URL. The selected value becomes one path segment.

**Result:** Opens the resulting same-origin page; empty options do nothing.

**Errors and notes:** Use regular server routes and keep authorization on the server.

### Examples

```html
<label>Go to a reference page
	<select data-select="navigate, /contents">
		<option value="">Choose…</option>
		<option value="effects.html">Effects</option>
		<option value="scroll.html">Auto-scroll</option>
	</select>
</label>
```

**See also:** [data-ajax: load](https://js.kumbia.app/contents/data-ajax-load.html), [data-select: group](https://js.kumbia.app/contents/data-select-group.html)

## data-select: group

[Web reference](https://js.kumbia.app/contents/data-select-group.html)

Switch between groups without discarding input.

```html
data-select="group, selector"
```

**Parameters:** selector: CSS selector for the groups. Their data-group values match the option values.

**Result:** Shows the matching group and hides the others.

**Errors and notes:** Without a matching group, visibility stays unchanged.

### Examples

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

**See also:** [data-select: navigate](https://js.kumbia.app/contents/data-select-navigate.html), [data-effect: show](https://js.kumbia.app/contents/data-effect-show.html)

## data-effect: show

[Web reference](https://js.kumbia.app/contents/data-effect-show.html)

Reveal a hidden element.

```html
data-effect="show[, selector]"
```

**Parameters:** selector: optional CSS selector. Omit it to target the trigger.

**Result:** Clears hidden and the legacy hide class for matching elements.

**Errors and notes:** A parent that remains hidden still controls visibility.

### Examples

```html
<button type="button" data-effect="show, #message">Show</button>
<p id="message" hidden>Hello.</p>
```

**See also:** [data-select: group](https://js.kumbia.app/contents/data-select-group.html), [data-effect: hide](https://js.kumbia.app/contents/data-effect-hide.html)

## data-effect: hide

[Web reference](https://js.kumbia.app/contents/data-effect-hide.html)

Hide an element without removing it.

```html
data-effect="hide[, selector]"
```

**Parameters:** selector: optional CSS selector. Omit it to target the trigger.

**Result:** Sets hidden on the target. Its content and values remain in the DOM.

**Errors and notes:** Use data-dom: remove if the node should be removed.

### Examples

```html
<button type="button" data-effect="hide, #message">Hide</button>
<p id="message">This stays in the DOM.</p>
```

**See also:** [data-effect: show](https://js.kumbia.app/contents/data-effect-show.html), [data-effect: toggle](https://js.kumbia.app/contents/data-effect-toggle.html)

## data-effect: toggle

[Web reference](https://js.kumbia.app/contents/data-effect-toggle.html)

Switch an element between hidden and visible.

```html
data-effect="toggle[, selector]"
```

**Parameters:** selector: optional CSS selector. Omit it to target the trigger.

**Result:** Shows a hidden element or hides a visible one.

**Errors and notes:** This switches visibility, not arbitrary attributes.

### Examples

```html
<button type="button" data-effect="toggle, #message">Toggle</button>
<p id="message" hidden>Hello.</p>
```

**See also:** [data-effect: hide](https://js.kumbia.app/contents/data-effect-hide.html), [data-effect: fade-out](https://js.kumbia.app/contents/data-effect-fade-out.html)

## data-effect: fade-out

[Web reference](https://js.kumbia.app/contents/data-effect-fade-out.html)

Fade an element out before hiding it.

```html
data-effect="fade-out[, selector]"
```

**Parameters:** selector: optional CSS selector. Omit it to target the trigger.

**Result:** Hides the target when the animation finishes.

**Errors and notes:** The default is 200 ms; reduced motion uses the final state immediately.

### Examples

```html
<button type="button" data-effect="fade-out, #message">Fade out</button>
<button type="button" data-effect="show, #message">Reset</button>
<p id="message">This fades out.</p>
```

**See also:** [data-effect: toggle](https://js.kumbia.app/contents/data-effect-toggle.html), [data-effect: slide-down](https://js.kumbia.app/contents/data-effect-slide-down.html)

## data-effect: slide-down

[Web reference](https://js.kumbia.app/contents/data-effect-slide-down.html)

Reveal an element with a downward animation.

```html
data-effect="slide-down[, selector]"
```

**Parameters:** selector: optional CSS selector. Omit it to target the trigger.

**Result:** Shows the target and animates its reveal.

**Errors and notes:** Reduced motion shows it immediately.

### Examples

```html
<button type="button" data-effect="slide-down, #message">Slide down</button>
<button type="button" data-effect="hide, #message">Reset</button>
<p id="message" hidden>This slides down.</p>
```

**See also:** [data-effect: fade-out](https://js.kumbia.app/contents/data-effect-fade-out.html), [data-attr: set](https://js.kumbia.app/contents/data-attr-set.html)

## data-attr: set

[Web reference](https://js.kumbia.app/contents/data-attr-set.html)

Set a supported attribute on another element.

```html
data-attr="set, selector, name, value"
```

**Parameters:** selector: target. name: attribute. value: new string.

**Result:** Updates the target attribute without replacing the element.

**Errors and notes:** Writes are limited to title, supported ARIA attributes, and password/text input switching.

### Examples

```html
<button type="button" data-attr="set, #message, title, Updated title">Set title</button>
<p id="message">Hover here to see the title.</p>
```

**See also:** [data-effect: slide-down](https://js.kumbia.app/contents/data-effect-slide-down.html), [data-attr: toggle](https://js.kumbia.app/contents/data-attr-toggle.html)

## data-attr: toggle

[Web reference](https://js.kumbia.app/contents/data-attr-toggle.html)

Switch an attribute between two strings.

```html
data-attr="toggle, selector, name, a, b"
```

**Parameters:** selector: target. name: attribute. a and b: the two permitted values.

**Result:** Changes the same element. Password visibility preserves the typed value and selection.

**Errors and notes:** The current value must match a or b. A password-toggle button with aria-pressed reflects whether the field is visible.

### Examples

```html
<p data-field-group>
	<label for="passphrase">
		<span>Passphrase</span>
		<input id="passphrase" type="password" placeholder=" " autocomplete="current-password">
	</label>
	<button type="button" data-attr="toggle, #passphrase, type, password, text" aria-controls="passphrase" aria-label="Show or hide passphrase" aria-pressed="false"></button>
</p>
```

**See also:** [data-attr: set](https://js.kumbia.app/contents/data-attr-set.html), [data-action: active](https://js.kumbia.app/contents/data-action-active.html)

## data-action: active

[Web reference](https://js.kumbia.app/contents/data-action-active.html)

Mark one control as current.

```html
data-action="active[, selector]"
```

**Parameters:** selector: optional group selector; otherwise uses the nearest nav, ul, ol or section.

**Result:** Removes active and aria-current from the other matching controls and sets them on the trigger.

**Errors and notes:** Scope the selector to this set of controls.

### Examples

```html
<section>
	<button type="button" aria-current="true" data-action="active">First</button>
	<button type="button" data-action="active">Second</button>
</section>
```

**See also:** [data-attr: toggle](https://js.kumbia.app/contents/data-attr-toggle.html), [data-action: alert](https://js.kumbia.app/contents/data-action-alert.html)

## data-action: alert

[Web reference](https://js.kumbia.app/contents/data-action-alert.html)

Show a native browser alert.

```html
data-action="alert, message"
```

**Parameters:** message: text passed to the browser.

**Result:** Displays the browser’s native alert dialog.

**Errors and notes:** Use it only for information that needs immediate attention.

### Examples

```html
<button type="button" data-action="alert, A native browser alert.">Show an alert</button>
```

**See also:** [data-action: active](https://js.kumbia.app/contents/data-action-active.html), [data-guard: confirm](https://js.kumbia.app/contents/data-guard-confirm.html)

## data-guard: confirm

[Web reference](https://js.kumbia.app/contents/data-guard-confirm.html)

Ask for confirmation before an action runs.

```html
data-guard="confirm, message"
```

**Parameters:** message: text passed to the browser. Put the guard on the actionable element.

**Result:** Proceeding runs the associated action; cancelling leaves its target unchanged.

**Errors and notes:** Server-side authorization remains required for writes.

### Examples

```html
<p>
	<button type="button" data-guard="confirm, Hide the example?" data-effect="hide, #confirm-target">Confirm hiding</button>
	<button type="button" data-effect="show, #confirm-target">Reset</button>
</p>
<p id="confirm-target">I stay visible if you cancel.</p>
```

**See also:** [data-action: alert](https://js.kumbia.app/contents/data-action-alert.html), [data-action: click](https://js.kumbia.app/contents/data-action-click.html)

## data-action: click

[Web reference](https://js.kumbia.app/contents/data-action-click.html)

Activate an existing control.

```html
data-action="click, selector"
```

**Parameters:** selector: CSS selector for the control to activate.

**Result:** Calls click on matching targets and avoids recursively triggering itself.

**Errors and notes:** Use a real, accessible control as the target.

### Examples

```html
<p><button type="button" data-action="click, #proxy-target">Proxy button</button>
<button type="button" id="proxy-target" data-effect="toggle, #proxy-result">Original button</button></p>
<p id="proxy-result" hidden>Both buttons reach the original action.</p>
```

**See also:** [data-guard: confirm](https://js.kumbia.app/contents/data-guard-confirm.html), [data-dom: clone-append](https://js.kumbia.app/contents/data-dom-clone-append.html)

## data-dom: clone-append

[Web reference](https://js.kumbia.app/contents/data-dom-clone-append.html)

Clone one element and append it to a destination.

```html
data-dom="clone-append, source, selector"
```

**Parameters:** source: source selector. selector: destination selector.

**Result:** Appends a deep clone. The original stays in place.

**Errors and notes:** Do not clone unique IDs. KumbiaJS delegated actions still work in inserted markup.

### Examples

```html
<button type="button" data-dom="clone-append, #clone-source li, #clone-list">Clone an item</button>
<ul id="clone-source" hidden><li>New item <button type="button" data-dom="remove, parent">Remove</button></li></ul>
<ul id="clone-list"><li>Original list entry</li></ul>
```

**See also:** [data-action: click](https://js.kumbia.app/contents/data-action-click.html), [data-dom: remove](https://js.kumbia.app/contents/data-dom-remove.html)

## data-dom: remove

[Web reference](https://js.kumbia.app/contents/data-dom-remove.html)

Remove an element when the trigger is activated.

```html
data-dom="remove[, selector]"
```

**Parameters:** selector: optional CSS selector, parent, or parent parent. Omit it to remove the trigger.

**Result:** Removes matching nodes from the DOM.

**Errors and notes:** This is not a request to delete data on the server.

### Examples

```html
<p>Temporary item <button type="button" data-dom="remove, parent">Remove</button></p>
```

**See also:** [data-dom: clone-append](https://js.kumbia.app/contents/data-dom-clone-append.html), [data-class: toggle](https://js.kumbia.app/contents/data-class-toggle.html)

## data-class: toggle

[Web reference](https://js.kumbia.app/contents/data-class-toggle.html)

Toggle a CSS class without replacing the target.

```html
data-class="toggle, selector, name"
```

**Parameters:** selector: CSS selector; leave the field empty to target the trigger. name: class to toggle.

**Result:** Adds the class if missing and removes it if present.

**Errors and notes:** Use an existing class with a defined purpose.

### Examples

```html
<button type="button" data-class="toggle, #class-target, hide">Toggle the hide class</button>
<p id="class-target">Only a class changes.</p>
```

**See also:** [data-dom: remove](https://js.kumbia.app/contents/data-dom-remove.html), [data-action: copy](https://js.kumbia.app/contents/data-action-copy.html)

## data-action: copy

[Web reference](https://js.kumbia.app/contents/data-action-copy.html)

Copy text to the clipboard.

```html
data-action="copy[, text]"
```

**Parameters:** text: optional text; a link’s href is used when omitted.

**Result:** On success, emits kumbia:copy. The project can display its own confirmation.

**Errors and notes:** Requires a secure context and clipboard support; failure emits kumbia:error.

### Examples

```html
<button type="button" data-action="copy, https://js.kumbia.app/">Copy KumbiaJS link</button>
```

**See also:** [data-class: toggle](https://js.kumbia.app/contents/data-class-toggle.html), [data-action: share](https://js.kumbia.app/contents/data-action-share.html)

## data-action: share

[Web reference](https://js.kumbia.app/contents/data-action-share.html)

Open native sharing for a link.

```html
data-action="share[, url]"
```

**Parameters:** url: an HTTP(S) URL; a link’s href is used when omitted.

**Result:** On success, emits kumbia:share; cancellation stays silent.

**Errors and notes:** Requires native Web Share support. Failure emits kumbia:error rather than silently copying.

### Examples

```html
<button type="button" data-action="share, https://js.kumbia.app/">Share KumbiaJS link</button>
```

**See also:** [data-action: copy](https://js.kumbia.app/contents/data-action-copy.html), [data-ch: replace](https://js.kumbia.app/contents/data-ch-replace.html)

## data-ch: replace

[Web reference](https://js.kumbia.app/contents/data-ch-replace.html)

Refresh a read-only region on channel notices and reconnects.

```html
data-ch="replace, stream, fragment[, sse or ws]"
```

**Parameters:** stream: subscription URL. fragment: same-origin HTML endpoint. Transport defaults to SSE.

**Result:** Fetches the current state on connect, notice and reconnect. Updates replace the target’s contents.

**Errors and notes:** Authorize both endpoints on the server. Existing editors are protected; see kumbia:channel-stale.

### Examples

#### Replace a fragment

SSE is the default. The fragment is read on connection and reconnection as well as on messages. Choose a read-only container; replace skips editors and emits kumbia:channel-stale. The cancelable kumbia:channel-before-update event lets the app protect other drafts.

```html
<section data-ch="replace, /chat/sse?ch=sheet_42, /sheets/summary/42">Sheet summary</section>
```

#### Use WebSocket

Pass ws as the last argument. A relative URL uses WebSocket on this host. Both transports reconnect with bounded backoff. If the server publishes heartbeats, set channelIdleMs through Kumbia.config to a timeout longer than the heartbeat interval: SSE uses a named heartbeat event, WebSocket uses a JSON object with type heartbeat. There is no polling.

```html
<section data-ch="replace, /chat/ws?ch=sheet_42, /sheets/summary/42, ws">Sheet summary</section>
```

**See also:** [data-action: share](https://js.kumbia.app/contents/data-action-share.html), [data-ch: append](https://js.kumbia.app/contents/data-ch-append.html)

## data-ch: append

[Web reference](https://js.kumbia.app/contents/data-ch-append.html)

Append individual fragments when the channel announces them.

```html
data-ch="append, stream, route[, sse or ws]"
```

**Parameters:** stream: subscription URL. route: allowed same-origin fragment path. Optional transport defaults to SSE.

**Result:** Accepts JSON with a matching url and appends the returned HTML.

**Errors and notes:** Use a trailing slash for descendants. Reconnect does not replay missed items; recover from an application cursor.

### Examples

```html
<section data-ch="append, /chat/sse?ch=room_42, /messages/42/">Messages</section>
```

**See also:** [data-ch: replace](https://js.kumbia.app/contents/data-ch-replace.html), [data-scroll: follow](https://js.kumbia.app/contents/data-scroll-follow.html)

## data-scroll: follow

[Web reference](https://js.kumbia.app/contents/data-scroll-follow.html)

Keep a scrolling log at its newest entry.

```html
data-scroll="follow"
```

**Parameters:** Place the attribute on the scroll container.

**Result:** New descendants cause the container to scroll to its end.

**Errors and notes:** Use it for logs and streams, not containers the reader needs to browse at their own position.

### Examples

```html
<button type="button" data-dom="clone-append, #log-source li, #example-log">Add a log entry</button>
<ul id="log-source" hidden>
	<li>A new message arrived.</li>
</ul>
<ol id="example-log" data-demo-scroll data-scroll="follow" tabindex="0" aria-label="Example log">
	<li>First entry</li>
	<li>Another entry</li>
	<li>Latest entry</li>
</ol>
```

**See also:** [data-ch: append](https://js.kumbia.app/contents/data-ch-append.html), [data-dom: remove-id](https://js.kumbia.app/contents/data-dom-remove-id.html)

## data-dom: remove-id

[Web reference](https://js.kumbia.app/contents/data-dom-remove-id.html)

Remove an existing node when a server fragment is inserted.

```html
data-dom="remove-id, native-id"
```

**Parameters:** native-id: the target’s ID, without the # prefix.

**Result:** Removes the target and consumes the marker. It does not wait for a click.

**Errors and notes:** Only include markers in trusted same-origin server fragments.

### Examples

#### Remove an element by ID

Trusted server HTML can include a removal marker. It removes the target by its native id, then removes itself.

```html
<a href="/demos/fragment.php?kind=remove" data-ajax="replace, #remove-mount">Load a removal marker</a>
<p id="demo-row">This row will be removed.</p>
<p id="remove-mount" aria-live="polite">Waiting for the fragment.</p>
```

#### Fragment returned by the server

```html
<span data-dom="remove-id, demo-row"></span>
```

**See also:** [data-scroll: follow](https://js.kumbia.app/contents/data-scroll-follow.html), [config()](https://js.kumbia.app/contents/config.html)

## config()

[Web reference](https://js.kumbia.app/contents/config.html)

Update the framework's shared configuration.

```javascript
Kumbia.config(options)
```

**Parameters:** options: debug (default false) enables console diagnostics; channelIdleMs (default 0, disabled) sets the channel idle timeout in milliseconds; headers (default X-Requested-With: XMLHttpRequest), credentials (default same-origin) and cache (default no-store) configure framework fetches.

**Result:** Returns Kumbia for chaining.

**Errors and notes:** Omitted options keep their previous values. Passing headers replaces the entire configured header set; it does not merge it with the previous set. A fetch can additionally supply per-request headers. Do not put secrets in frontend configuration. If using a heartbeat, set the idle timeout longer than its interval.

### Examples

```javascript
Kumbia.config({ debug: true });
```

**See also:** [data-dom: remove-id](https://js.kumbia.app/contents/data-dom-remove-id.html), [use()](https://js.kumbia.app/contents/use.html)

## use()

[Web reference](https://js.kumbia.app/contents/use.html)

Initialize a plugin using the public API.

```javascript
Kumbia.use(plugin)
```

**Parameters:** plugin: a function called immediately with Kumbia, Kumbia.utils and Kumbia.fx, in that order.

**Result:** Returns Kumbia for chaining. A non-function is ignored; the callback's return value is not used.

**Errors and notes:** A synchronous exception thrown by the callback propagates to the caller. Only load JavaScript you trust.

### Examples

```javascript
Kumbia.use(function (kumbia, utils, effects) {
	console.log(kumbia.version, utils.toQuery({ page: 1 }), effects);
});
```

**See also:** [config()](https://js.kumbia.app/contents/config.html), [rescan()](https://js.kumbia.app/contents/rescan.html)

## rescan()

[Web reference](https://js.kumbia.app/contents/rescan.html)

Scan the document for auto-scroll containers, removal markers and channel subscriptions.

```javascript
Kumbia.rescan()
```

**Parameters:** No parameters.

**Result:** Returns Kumbia for chaining. Repeated calls reuse active delegated listeners, observers and existing channel subscriptions.

**Errors and notes:** Normally new nodes are observed automatically after startup. Call rescan() to start framework bindings again after destroy().

### Examples

```javascript
Kumbia.rescan();
```

**See also:** [use()](https://js.kumbia.app/contents/use.html), [destroy()](https://js.kumbia.app/contents/destroy.html)

## destroy()

[Web reference](https://js.kumbia.app/contents/destroy.html)

Remove the framework’s shared listeners and mutation observer, disconnect auto-scroll observers and stop channel subscriptions.

```javascript
Kumbia.destroy()
```

**Parameters:** No parameters.

**Result:** Returns undefined. A later rescan() can restart the framework.

**Errors and notes:** Does not roll back DOM changes, reset configuration or cancel an ordinary AJAX request already in flight. destroy() is not a cancellation API for effects already started; an auto-scroll frame already queued may run once.

### Examples

```javascript
Kumbia.destroy();
Kumbia.rescan();
```

**See also:** [rescan()](https://js.kumbia.app/contents/rescan.html), [attr.get()](https://js.kumbia.app/contents/attr-get.html)

## attr.get()

[Web reference](https://js.kumbia.app/contents/attr-get.html)

Read one attribute without modifying the element.

```javascript
Kumbia.attr.get(element, name)
```

**Parameters:** element: an Element. name: the HTML attribute name.

**Result:** Returns the attribute string or null when absent.

**Errors and notes:** Use the JavaScript API for reads; data-attr only provides set and toggle.

### Examples

```javascript
console.log(Kumbia.attr.get(document.documentElement, "lang"));
```

**See also:** [destroy()](https://js.kumbia.app/contents/destroy.html), [attr.set()](https://js.kumbia.app/contents/attr-set.html)

## attr.set()

[Web reference](https://js.kumbia.app/contents/attr-set.html)

Write an allowed attribute from JavaScript.

```javascript
Kumbia.attr.set(element, name, value)
```

**Parameters:** element: target. name: supported attribute. value: new string.

**Result:** Returns the value it wrote.

**Errors and notes:** Unsupported writes throw TypeError. See data-attr: set for the write policy.

### Examples

```javascript
Kumbia.attr.set(document.body, "title", "KumbiaJS");
```

**See also:** [attr.get()](https://js.kumbia.app/contents/attr-get.html), [attr.toggle()](https://js.kumbia.app/contents/attr-toggle.html)

## attr.toggle()

[Web reference](https://js.kumbia.app/contents/attr-toggle.html)

Alternate an allowed attribute between two values.

```javascript
Kumbia.attr.toggle(element, name, a, b)
```

**Parameters:** element: target. name: supported attribute. a and b: possible strings.

**Result:** Returns the value it wrote.

**Errors and notes:** Throws TypeError if the current value is not one of the alternatives or the write is unsupported.

### Examples

```javascript
const button = document.createElement("button");
button.setAttribute("aria-pressed", "false");
console.log(Kumbia.attr.toggle(button, "aria-pressed", "false", "true"));
```

**See also:** [attr.set()](https://js.kumbia.app/contents/attr-set.html), [utils.toQuery()](https://js.kumbia.app/contents/utils-toQuery.html)

## utils.toQuery()

[Web reference](https://js.kumbia.app/contents/utils-toQuery.html)

Build an encoded query string.

```javascript
Kumbia.utils.toQuery(params)
```

**Parameters:** params: input accepted by URLSearchParams.

**Result:** Returns a string beginning with ? or an empty string.

**Errors and notes:** It does not send a request.

### Examples

```javascript
console.log(Kumbia.utils.toQuery({ page: 2 }));
```

**See also:** [attr.toggle()](https://js.kumbia.app/contents/attr-toggle.html), [utils.fetch()](https://js.kumbia.app/contents/utils-fetch.html)

## utils.fetch()

[Web reference](https://js.kumbia.app/contents/utils-fetch.html)

Request HTML or a Response from a same-origin URL.

```javascript
Kumbia.utils.fetch(url, options = {})
```

**Parameters:** url: endpoint. options can include method, params, body, headers, signal and response.

**Result:** Returns a promise for the response text, or Response when response is true.

**Errors and notes:** Cross-origin URLs and redirects are rejected. In text mode, non-success HTTP status rejects the promise.

### Examples

```javascript
const controller = new AbortController();
const response = await Kumbia.utils.fetch("/demos/fragment.php?kind=link", {
	response: true,
	signal: controller.signal
});
```

**See also:** [utils.toQuery()](https://js.kumbia.app/contents/utils-toQuery.html), [utils.buildUrlWithSegment()](https://js.kumbia.app/contents/utils-buildUrlWithSegment.html)

## utils.buildUrlWithSegment()

[Web reference](https://js.kumbia.app/contents/utils-buildUrlWithSegment.html)

Append one encoded path segment to a URL.

```javascript
Kumbia.utils.buildUrlWithSegment(base, value)
```

**Parameters:** base: URL or relative path. value: segment to append.

**Result:** Returns the absolute URL, or an empty string for an empty or dot segment.

**Errors and notes:** Does not navigate or authorize the resulting URL.

### Examples

```javascript
console.log(Kumbia.utils.buildUrlWithSegment("/demos/choice/", "green.html"));
```

**See also:** [utils.fetch()](https://js.kumbia.app/contents/utils-fetch.html), [utils.parseHTML()](https://js.kumbia.app/contents/utils-parseHTML.html)

## utils.parseHTML()

[Web reference](https://js.kumbia.app/contents/utils-parseHTML.html)

Parse a trusted HTML fragment.

```javascript
Kumbia.utils.parseHTML(html)
```

**Parameters:** html: a string from a trusted source on your origin.

**Result:** Returns a DocumentFragment. Active elements and inline handlers are removed.

**Errors and notes:** Not a sanitizer. Never use it to insert untrusted user HTML.

### Examples

```javascript
const fragment = Kumbia.utils.parseHTML("<p>Hello.</p>");
console.log(fragment.textContent);
```

**See also:** [utils.buildUrlWithSegment()](https://js.kumbia.app/contents/utils-buildUrlWithSegment.html), [utils.on()](https://js.kumbia.app/contents/utils-on.html)

## utils.on()

[Web reference](https://js.kumbia.app/contents/utils-on.html)

Delegate an event to matching controls.

```javascript
Kumbia.utils.on(type, selector, handler, root = document, signal)
```

**Parameters:** type: event name. selector: CSS selector. handler: callback. root and signal are optional.

**Result:** Returns a function that detaches the listener; inside the callback, this is the matched element.

**Errors and notes:** The match must belong to root. Keep the unsubscribe function for temporary listeners.

### Examples

```javascript
const unsubscribe = Kumbia.utils.on("click", "button", function () {
\tconsole.log(this.textContent);
});
// Call unsubscribe() when you no longer need the listener.
```

**See also:** [utils.parseHTML()](https://js.kumbia.app/contents/utils-parseHTML.html), [fx.show()](https://js.kumbia.app/contents/fx-show.html)

## fx.show()

[Web reference](https://js.kumbia.app/contents/fx-show.html)

Show an element from JavaScript.

```javascript
Kumbia.fx.show(element)
```

**Parameters:** element: target Element.

**Result:** Returns undefined; clears hidden.

**Errors and notes:** For an HTML-only control use data-effect: show.

### Examples

```javascript
const item = document.createElement("p");
item.hidden = true;
Kumbia.fx.show(item);
```

**See also:** [utils.on()](https://js.kumbia.app/contents/utils-on.html), [fx.hide()](https://js.kumbia.app/contents/fx-hide.html)

## fx.hide()

[Web reference](https://js.kumbia.app/contents/fx-hide.html)

Hide an element from JavaScript.

```javascript
Kumbia.fx.hide(element)
```

**Parameters:** element: target Element.

**Result:** Returns undefined; sets hidden without removing the element.

**Errors and notes:** For an HTML-only control use data-effect: hide.

### Examples

```javascript
const item = document.createElement("p");
Kumbia.fx.hide(item);
```

**See also:** [fx.show()](https://js.kumbia.app/contents/fx-show.html), [fx.toggle()](https://js.kumbia.app/contents/fx-toggle.html)

## fx.toggle()

[Web reference](https://js.kumbia.app/contents/fx-toggle.html)

Switch an element’s visibility from JavaScript.

```javascript
Kumbia.fx.toggle(element)
```

**Parameters:** element: target Element.

**Result:** Returns undefined; switches between hidden and visible.

**Errors and notes:** For an HTML-only control use data-effect: toggle.

### Examples

```javascript
const item = document.createElement("p");
Kumbia.fx.toggle(item);
```

**See also:** [fx.hide()](https://js.kumbia.app/contents/fx-hide.html), [fx.fadeOut()](https://js.kumbia.app/contents/fx-fadeOut.html)

## fx.fadeOut()

[Web reference](https://js.kumbia.app/contents/fx-fadeOut.html)

Fade an element and then hide it.

```javascript
Kumbia.fx.fadeOut(element, ms = 200)
```

**Parameters:** element: target Element. ms: duration in milliseconds.

**Result:** Returns undefined rather than an animation promise.

**Errors and notes:** Reduced motion skips the animation.

### Examples

```javascript
Kumbia.fx.fadeOut(document.querySelector("main"), 180);
```

**See also:** [fx.toggle()](https://js.kumbia.app/contents/fx-toggle.html), [fx.slideDown()](https://js.kumbia.app/contents/fx-slideDown.html)

## fx.slideDown()

[Web reference](https://js.kumbia.app/contents/fx-slideDown.html)

Show an element with a downward reveal.

```javascript
Kumbia.fx.slideDown(element, ms = 200)
```

**Parameters:** element: target Element. ms: duration in milliseconds.

**Result:** Returns undefined rather than an animation promise.

**Errors and notes:** Reduced motion skips the animation.

### Examples

```javascript
Kumbia.fx.slideDown(document.querySelector("main"), 180);
```

**See also:** [fx.fadeOut()](https://js.kumbia.app/contents/fx-fadeOut.html), [scroll.setup()](https://js.kumbia.app/contents/scroll-setup.html)

## scroll.setup()

[Web reference](https://js.kumbia.app/contents/scroll-setup.html)

Observe a scroll container and follow new content.

```javascript
Kumbia.scroll.setup(element)
```

**Parameters:** element: scroll container.

**Result:** Returns undefined. Sets up one observer per container and scrolls immediately.

**Errors and notes:** The declarative alternative is data-scroll: follow.

### Examples

```javascript
Kumbia.scroll.setup(document.querySelector("#log"));
```

**See also:** [fx.slideDown()](https://js.kumbia.app/contents/fx-slideDown.html), [scroll.scan()](https://js.kumbia.app/contents/scroll-scan.html)

## scroll.scan()

[Web reference](https://js.kumbia.app/contents/scroll-scan.html)

Find existing declarative scroll containers.

```javascript
Kumbia.scroll.scan(root = document)
```

**Parameters:** root: optional Element or Document.

**Result:** Returns undefined and sets up matching containers.

**Errors and notes:** Ordinary inserted markup is scanned by the framework automatically.

### Examples

```javascript
Kumbia.scroll.scan(document.querySelector("main"));
```

**See also:** [scroll.setup()](https://js.kumbia.app/contents/scroll-setup.html), [scroll.force()](https://js.kumbia.app/contents/scroll-force.html)

## scroll.force()

[Web reference](https://js.kumbia.app/contents/scroll-force.html)

Scroll a container to the end on the next animation frame.

```javascript
Kumbia.scroll.force(element)
```

**Parameters:** element: connected scroll container.

**Result:** Returns undefined. Requests for the same frame are coalesced.

**Errors and notes:** It does not install an observer.

### Examples

```javascript
Kumbia.scroll.force(document.querySelector("#log"));
```

**See also:** [scroll.scan()](https://js.kumbia.app/contents/scroll-scan.html), [scroll.disconnect()](https://js.kumbia.app/contents/scroll-disconnect.html)

## scroll.disconnect()

[Web reference](https://js.kumbia.app/contents/scroll-disconnect.html)

Stop observing a scroll container.

```javascript
Kumbia.scroll.disconnect(element)
```

**Parameters:** element: container whose observer should stop.

**Result:** Returns undefined. Unobserved containers are left alone.

**Errors and notes:** Remove data-scroll before a later rescan if the element should stay detached from follow mode.

### Examples

```javascript
const log = document.querySelector("#log");
log.removeAttribute("data-scroll");
Kumbia.scroll.disconnect(log);
```

**See also:** [scroll.force()](https://js.kumbia.app/contents/scroll-force.html), [kumbia:error](https://js.kumbia.app/contents/kumbia-error.html)

## kumbia:error

[Web reference](https://js.kumbia.app/contents/kumbia-error.html)

Listen for a framework error on a control or its ancestor.

```javascript
element.addEventListener("kumbia:error", handler)
```

**Parameters:** handler: event listener. event.detail is the reported error.

**Result:** The event bubbles from the relevant element.

**Errors and notes:** Show a useful failure message without disclosing private request data.

### Examples

```javascript
document.addEventListener("kumbia:error", function (event) {
	console.error(event.detail);
});
```

**See also:** [scroll.disconnect()](https://js.kumbia.app/contents/scroll-disconnect.html)

## data-action

[Web reference](https://js.kumbia.app/contents/data-action.html)

Perform a declarative action on click. In this example, the selected button is highlighted.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** Buttons and links; optional target selector where allowed.

**Values and default:** click, selector; active[, selector]; alert, message; copy[, selector]; share[, selector]. No action without the attribute.

**Behaviour and notes:** Each action has its own method page. Copy and share depend on browser support and permissions; do not treat them as server actions.

```html
<section>
	<button type="button" aria-current="true" data-action="active">First</button>
	<button type="button" data-action="active">Second</button>
</section>
```

**Operations:** [data-action: active](https://js.kumbia.app/contents/data-action-active.html), [data-action: alert](https://js.kumbia.app/contents/data-action-alert.html), [data-action: click](https://js.kumbia.app/contents/data-action-click.html), [data-action: copy](https://js.kumbia.app/contents/data-action-copy.html), [data-action: share](https://js.kumbia.app/contents/data-action-share.html)

## data-ajax

[Web reference](https://js.kumbia.app/contents/data-ajax.html)

Request a trusted same-origin HTML fragment.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On links, forms, live-search inputs or selects according to the operation.

**Values and default:** replace, selector (link/form); append or prepend, selector (form); search, selector, url (input); load, selector, url (select). Without it native behavior remains.

**Behaviour and notes:** Responses must be trusted server-rendered HTML; validate and authorize writes server-side. Older live-search responses cannot overwrite newer ones.

```html
<a href="/demos/fragment.php?kind=link" data-ajax="replace, #ajax-result">Load fragment</a>
<p id="ajax-result" aria-live="polite">Waiting for the fragment.</p>
```

**Operations:** [data-ajax: replace](https://js.kumbia.app/contents/data-ajax-replace.html), [data-ajax: append](https://js.kumbia.app/contents/data-ajax-append.html), [data-ajax: prepend](https://js.kumbia.app/contents/data-ajax-prepend.html), [data-ajax: search](https://js.kumbia.app/contents/data-ajax-search.html), [data-ajax: load](https://js.kumbia.app/contents/data-ajax-load.html)

## data-attr

[Web reference](https://js.kumbia.app/contents/data-attr.html)

Write or alternate an allowed attribute.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On a click control, addressing an existing target selector.

**Values and default:** set, selector, name, value; toggle, selector, name, a, b. No implicit operation.

**Behaviour and notes:** Write policy supports title, aria-label, aria-pressed, aria-expanded, aria-current and password/text input type transitions; unsupported writes fail.

```html
<p data-field-group>
	<label for="passphrase">
		<span>Passphrase</span>
		<input id="passphrase" type="password" placeholder=" " autocomplete="current-password">
	</label>
	<button type="button" data-attr="toggle, #passphrase, type, password, text" aria-controls="passphrase" aria-label="Show or hide passphrase" aria-pressed="false"></button>
</p>
```

**Operations:** [data-attr: set](https://js.kumbia.app/contents/data-attr-set.html), [data-attr: toggle](https://js.kumbia.app/contents/data-attr-toggle.html)

## data-autoscroll

[Web reference](https://js.kumbia.app/contents/data-autoscroll.html)

Scroll a target to its end when an effect shows it.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** Presence on the target element, with an explicit show or slide-down effect on a control.

**Values and default:** Presence only. Without it, show does not force the scroll position. This is separate from ongoing data-scroll: follow.

**Behaviour and notes:** The target needs its own scrollable region. The framework schedules a frame and scrolls both axes to their ends.

```html
<button type="button" data-effect="show, #auto-box">Show scroll region</button>
<section id="auto-box" data-demo-scroll data-autoscroll hidden>
	<p>First line</p>
	<p>Second line</p>
	<p>Third line</p>
	<p>Fourth line</p>
	<p>Last line</p>
</section>
```

## data-ch

[Web reference](https://js.kumbia.app/contents/data-ch.html)

Listen for server notifications and update a fragment.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On the target container whose contents should stay current.

**Values and default:** replace or append, stream URL, fragment URL[, sse or ws]. SSE is the default transport.

**Behaviour and notes:** Use authorized same-origin endpoints; append requires a specific path. Connections are shared by stream URL, and reconnect requires server-side state recovery. The complete downloadable demo runs on a PHP server.

```html
<section data-ch="replace, /chat/sse?ch=sheet_42, /sheets/summary/42">Sheet summary</section>
```

**Operations:** [data-ch: replace](https://js.kumbia.app/contents/data-ch-replace.html), [data-ch: append](https://js.kumbia.app/contents/data-ch-append.html)

## data-class

[Web reference](https://js.kumbia.app/contents/data-class.html)

Toggle a CSS class on matching elements.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On a click control. Provide a CSS selector and an existing class name.

**Values and default:** toggle, selector, className. No default operation.

**Behaviour and notes:** Use this when working with classes in consuming applications; it does not prescribe a KumbiaCSS class.

```html
<button type="button" data-class="toggle, #class-target, hide">Toggle the hide class</button>
<p id="class-target">Only a class changes.</p>
```

**Operations:** [data-class: toggle](https://js.kumbia.app/contents/data-class-toggle.html)

## data-dialog

[Web reference](https://js.kumbia.app/contents/data-dialog.html)

Opt into opening an initial native modal on page load.

**Version:** Local 3.8.x candidate; not released with 3.3.0.

**Where to use it:** On a visible, non-nested native dialog; this behaviour is only in the 3.8.1+ local candidate.

**Values and default:** open. The marker is consumed on the initial scan; omitted means no automatic opening.

**Behaviour and notes:** Only one initial modal is opened, if none is already modal. Late AJAX fragments and unmarked dialogs do not open automatically. Not a feature of the published 3.3.0 distribution.

```html
<dialog id="dialog-start" data-dialog="open" aria-labelledby="dialog-start-title">
	<header>
		<h2 id="dialog-start-title">Information</h2>
	</header>
	<section>
		<p>This initial modal opens automatically.</p>
	</section>
	<footer>
		<button type="button" command="close" commandfor="dialog-start">Close</button>
	</footer>
</dialog>
```

## data-dialog-close

[Web reference](https://js.kumbia.app/contents/data-dialog-close.html)

Navigate to a safe local destination when the initial modal closes.

**Version:** Local 3.8.x candidate; not released with 3.3.0.

**Where to use it:** On the same native dialog as data-dialog="open"; local 3.8.2 candidate only.

**Values and default:** A root-relative same-origin HTTP(S) path such as /radar. Omit for normal close. Absolute or network paths, backslashes, controls, spaces and credentials are rejected.

**Behaviour and notes:** Native close replaces the history entry. Replacing content or destroying Kumbia does not navigate. Ordinary AJAX dialogs are unchanged.

```html
<dialog id="dialog-start" data-dialog="open" data-dialog-close="/radar" aria-label="Sign in">
	<section>
		<p>Sign-in information</p>
	</section>
	<footer>
		<button type="button" command="close" commandfor="dialog-start">Close</button>
	</footer>
</dialog>
```

## data-dom

[Web reference](https://js.kumbia.app/contents/data-dom.html)

Add or remove existing DOM elements.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On click controls for remove and clone-append; remove-id is processed when trusted fragments are inserted or scanned.

**Values and default:** remove[, selector]; clone-append, source, selector; remove-id, elementId. No default operation.

**Behaviour and notes:** Avoid duplicate element IDs; clone only a source that does not contain its destination. A removal marker is consumed after processing.

```html
<p>Temporary item <button type="button" data-dom="remove, parent">Remove</button></p>
```

**Operations:** [data-dom: clone-append](https://js.kumbia.app/contents/data-dom-clone-append.html), [data-dom: remove](https://js.kumbia.app/contents/data-dom-remove.html), [data-dom: remove-id](https://js.kumbia.app/contents/data-dom-remove-id.html)

## data-dragging

[Web reference](https://js.kumbia.app/contents/data-dragging.html)

Expose the temporary drag state of a file picker.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** KumbiaJS sets this attribute on a data-files container while a file is dragged over it. Application authors normally do not set it themselves.

**Values and default:** Presence while dragging; absent otherwise. There is no author-supplied value.

**Behaviour and notes:** It is a generated state for styling. The validated native FileList remains the source of submission.

```html
<section data-files="pick, 3, 5" aria-label="Attachments">
	<ul hidden></ul>
	<label>Choose or drop files <input type="file" name="files[]" accept="image/*,video/*" multiple></label>
	<output aria-live="polite" hidden></output>
</section>
```

**Operations:** [data-files: pick](https://js.kumbia.app/contents/data-files-pick.html)

## data-effect

[Web reference](https://js.kumbia.app/contents/data-effect.html)

Change visibility or animate an element on click.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On a native button or link; optional selector targets an existing element.

**Values and default:** show, hide, toggle, fade-out or slide-down[, selector]. If selector is omitted the matched control is the target.

**Behaviour and notes:** Animation respects reduced motion. Show clears the hidden state; hide leaves the element in the DOM.

```html
<button type="button" data-effect="toggle, #message">Toggle</button>
<p id="message" hidden>Hello.</p>
```

**Operations:** [data-effect: show](https://js.kumbia.app/contents/data-effect-show.html), [data-effect: hide](https://js.kumbia.app/contents/data-effect-hide.html), [data-effect: toggle](https://js.kumbia.app/contents/data-effect-toggle.html), [data-effect: fade-out](https://js.kumbia.app/contents/data-effect-fade-out.html), [data-effect: slide-down](https://js.kumbia.app/contents/data-effect-slide-down.html)

## data-field

[Web reference](https://js.kumbia.app/contents/data-field.html)

Keep an otherwise successful field in a KumbiaJS form submission.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On an input, textarea or select that is hidden by a containing element or legacy .hide.

**Values and default:** keep. Omitted fields under hidden containers are filtered by the KumbiaJS form logic; native hidden inputs already submit.

**Behaviour and notes:** Does not override disabled, unnamed or unchecked controls. Server-side validation is still required.

```html
<form action="/demos/fragment.php" method="post" data-ajax="replace, #keep-result">
	<label hidden><input name="message" value="Kept" data-field="keep"></label>
	<button type="submit">Send the kept value</button>
</form>
<p id="keep-result" aria-live="polite">Waiting.</p>
```

**Operations:** [data-field: keep](https://js.kumbia.app/contents/data-field-keep.html)

## data-files

[Web reference](https://js.kumbia.app/contents/data-files.html)

Collect files locally from the native picker or drop zone.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On a container with a direct label containing a file input, and a direct ul for previews. Optional direct output reports errors.

**Values and default:** pick, count, size[, videoSize]; numbers are positive integers, sizes in MiB. videoSize defaults to size; without multiple, at most one file.

**Behaviour and notes:** Updates native FileList; remove buttons, reset and drop keep it synchronized. Do not send files until a form submission; enforce authoritative limits server-side.

```html
<section data-files="pick, 3, 5" aria-label="Attachments">
	<ul hidden></ul>
	<label>Choose or drop files <input type="file" name="files[]" accept="image/*,video/*" multiple></label>
	<output aria-live="polite" hidden></output>
</section>
```

**Operations:** [data-files: pick](https://js.kumbia.app/contents/data-files-pick.html)

## data-filter

[Web reference](https://js.kumbia.app/contents/data-filter.html)

Filter existing rows locally as the user types.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On an input; supply a row selector and optionally a field selector.

**Values and default:** text, rows[, field]. Default field is row text. An empty query or one shorter than minlength restores rows hidden by this filter.

**Behaviour and notes:** No network request; case and accent insensitive. Previously hidden rows stay hidden. Emits kumbia:filter.

```html
<label>
	<span>Filter games</span>
	<input type="search" data-filter="text, #local-games > li, strong" placeholder="Type a title" autocomplete="off">
</label>
<ul id="local-games">
	<li><strong>Café International</strong> · Board game</li>
	<li><strong>Dragonbane</strong> · Role-playing game</li>
	<li><strong>HeroQuest</strong> · Board game</li>
</ul>
```

**Operations:** [data-filter: text](https://js.kumbia.app/contents/data-filter-text.html)

## data-group

[Web reference](https://js.kumbia.app/contents/data-group.html)

Identify content panels used by a grouped select.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On the panels included in the scope of select[data-select="group, selector"].

**Values and default:** The value must exactly match an option value. No default group is inferred.

**Behaviour and notes:** Selecting a matching option shows its panel and hides the other panels in that scope. If no match exists, visibility stays unchanged.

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

**Operations:** [data-select: group](https://js.kumbia.app/contents/data-select-group.html)

## data-guard

[Web reference](https://js.kumbia.app/contents/data-guard.html)

Confirm before a native action or declarative click proceeds.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On the same actionable element as the protected operation.

**Values and default:** confirm, message. Without it there is no confirmation guard.

**Behaviour and notes:** Cancel prevents default behavior and stops propagation; this is a UI guard, not authorization.

```html
<p>
	<button type="button" data-guard="confirm, Hide the example?" data-effect="hide, #confirm-target">Confirm hiding</button>
	<button type="button" data-effect="show, #confirm-target">Reset</button>
</p>
<p id="confirm-target">I stay visible if you cancel.</p>
```

**Operations:** [data-guard: confirm](https://js.kumbia.app/contents/data-guard-confirm.html)

## data-kumbia-replace-node

[Web reference](https://js.kumbia.app/contents/data-kumbia-replace-node.html)

Mark a secondary node replacement in a trusted AJAX POST response.

**Version:** Local source only; not included in the documented 3.3.0 distribution.

**Where to use it:** On a hidden and inert top-level response wrapper with exactly one element child. The value identifies existing elements by selector.

**Values and default:** CSS selector, with required hidden and inert attributes; without such a wrapper ordinary fragment replacement applies.

**Behaviour and notes:** A secondary replacement cannot overlap the primary target or another secondary target, and must match the existing element type. This is local source work, not the published 3.3.0 distribution.

```html
<span>Saved.</span>
<span hidden inert data-kumbia-replace-node="#counter">
	<small id="counter">3</small>
</span>
```

## data-popover-timeout

[Web reference](https://js.kumbia.app/contents/data-popover-timeout.html)

Close a native popover after a specified delay.

**Version:** Local source only; not included in the documented 3.3.0 distribution.

**Where to use it:** On the popover target, not its opening button. The local source listens for the native beforetoggle event.

**Values and default:** A positive integer in milliseconds, at most 2147483647. Omitted or invalid means untimed.

**Behaviour and notes:** The previous timer is cancelled when closing, reopening or destroying the library. Source-only behaviour, not included in the published 3.3.0 script.

```html
<button type="button" popovertarget="notice">Show notice</button>
<aside id="notice" popover data-popover-timeout="8000">
	<p>This notice closes after eight seconds.</p>
	<button type="button" popovertarget="notice" popovertargetaction="hide">Close</button>
</aside>
```

## data-scroll

[Web reference](https://js.kumbia.app/contents/data-scroll.html)

Follow appended content or opt in to direction-aware navigation.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On a scrollable container for follow; the local source also detects a hide-down marker on document navigation.

**Values and default:** follow: force the region to its end initially and after children change. hide-down: local source opt-in to document scroll direction. No attribute means no opt-in.

**Behaviour and notes:** The hide-down integration is source-only; presentation and keyboard focus are handled by the consuming CSS. Follow is documented in 3.3.0.

```html
<button type="button" data-dom="clone-append, #log-source li, #example-log">Add a log entry</button>
<ul id="log-source" hidden>
	<li>A new message arrived.</li>
</ul>
<ol id="example-log" data-demo-scroll data-scroll="follow" tabindex="0" aria-label="Example log">
	<li>First entry</li>
	<li>Another entry</li>
	<li>Latest entry</li>
</ol>
```

**Operations:** [data-scroll: follow](https://js.kumbia.app/contents/data-scroll-follow.html)

## data-scroll-direction

[Web reference](https://js.kumbia.app/contents/data-scroll-direction.html)

Expose the direction of document movement.

**Version:** Local source only; not included in the documented 3.3.0 distribution.

**Where to use it:** KumbiaJS local scroll-direction source sets this state on html when a data-scroll="hide-down" marker exists.

**Values and default:** down while moving downward by at least 8 pixels; removed on upward movement or at the top. Do not author it as a static permanent state.

**Behaviour and notes:** The consumer stylesheet decides presentation, including the keyboard focus exception. Not included in published 3.3.0.

```html
<nav data-scroll="hide-down" aria-label="Primary">
	<a href="/contents/data-scroll">Scroll reference</a>
</nav>
<!-- When scrolling down, the local source sets data-scroll-direction="down" on html. -->
```

## data-select

[Web reference](https://js.kumbia.app/contents/data-select.html)

Navigate or toggle panels when a select changes.

**Version:** Included in the 3.3.0 distribution.

**Where to use it:** On a native select control.

**Values and default:** navigate, baseURL; group, scopeSelector. No default operation.

**Behaviour and notes:** Navigate appends an encoded option path segment using a same-origin URL. Group matches the option value against data-group on panels.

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

**Operations:** [data-select: navigate](https://js.kumbia.app/contents/data-select-navigate.html), [data-select: group](https://js.kumbia.app/contents/data-select-group.html)
