KumbiaJS @KUMBIA_VERSION@: Channel demo
---------------------------
Copy this directory into your local Apache document root (for example
htdocs/ficha-demo in XAMPP). Open http://localhost/ficha-demo/ in two tabs.
Change the state and save in one; the other should update without a reload.

Use PHP 8.1+ on a local server that accepts concurrent requests and
flushes an SSE response immediately. The single-worker PHP development
server on Windows cannot serve a save request while a stream is open.
The SSE request closes after 20 seconds; the browser reconnects and reads
the latest state. Close a tab to stop that tab's stream.

index.php: view, KumbiaJS and data-ch
guardar.php: POST that changes the state and increments its revision
eventos.php: SSE endpoint for the declared channel
resumen.php: GET returning only the updated HTML
ficha.php: demo state and escaped HTML fragment

The PHP process checks a local file; the browser does not poll.
This is a loopback-only demo, not a production broker. For real private
data, authorize every subscription and fragment request on the server
and protect writes. Check stream buffering and size the server for long
connections. Documentation: https://js.kumbia.app/contents/channels.html
