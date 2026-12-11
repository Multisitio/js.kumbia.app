# KumbiaJS

Dependency-free browser behaviors declared with `data-*`. The documentation uses KumbiaCSS and the same JavaScript served for download.

[Documentation](https://js.kumbia.app/) · [Changelog](web/changelog.md)

## Build and preview

```sh
python -m pip install -r requirements.txt
python build.py
php -S 127.0.0.1:8080 -t web
```

Open http://127.0.0.1:8080/. Pygments highlights HTML and JavaScript when generating the static pages. The browser does not load a highlighter; PHP is only used for the stateless AJAX examples. No application database is involved.

## KumbiaJS 3

A declaration uses one family and a stable command shape: operation, target, arguments.

    data-attr="toggle, #passphrase, type, password, text"
    data-ajax="replace, #results"
    data-action="copy"

An argument with commas can use double quotes inside a single-quoted HTML attribute. A literal double quote inside that argument is doubled. URLs and form methods stay in native attributes when available. Loading trusted same-origin server fragments does not make the library an HTML sanitizer.

The current download is /javascript/kumbia-3.3.0.js. The [minified CDN build](https://js.kumbia.app/javascript/kumbia-3.3.0.min.js) uses the same version. Load the versioned URL directly without a query string. The 3.1 and 3.0 downloads remain unchanged. The unversioned /javascript/kumbia.js stays on 2.6.0 for existing consumers. Version 3 does not read 2.x declarations. Update the markup and bundle together; the Migration page gives the family mapping. Clipboard and share require a secure context; the automated checks double the browser APIs.

## Local filter

    data-filter="text, #games > li, strong"

Filter rows already on the page, without AJAX. The last argument is optional and selects what to search inside each row. Enter can still submit a native form.

## Attachments

    data-files="pick, 4, 5, 24"

Pick, drop, preview and remove files before form submission. Use a native file control within a label and a list for previews. See Files in the reference.

## Live channels
    data-ch="replace, /chat/sse?ch=sheet_42, /sheets/summary/42"
    data-ch="replace, /chat/ws?ch=sheet_42, /sheets/summary/42, ws"

See Channels in the reference for append, reconnect, heartbeats and server authorization.

## Source and compatibility

The portable surface comes from ROLEplus Componentes v2.5, with fetch cancellation/raw response support and native visibility from Fichas. The source is split by responsibility under `src/`: requests, effects, scrolling, actions and boot/API. MTGsearch's jQuery adapter and ROLEplus Editor's autosave are not included. See Migration in the docs for the explicit changes from the project forks.

JavaScript in this site is external. For the unmodified project forks, keep using their own files until they are explicitly migrated.

## Browser checks

Install the optional test dependency with `python -m pip install -r tests/requirements.txt`, then run `python tests/browser.py http://127.0.0.1:8080 "path/to/chrome"` while the preview is running.
