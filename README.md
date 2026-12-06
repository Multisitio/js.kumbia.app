# KumbiaJS

Dependency-free browser behaviors declared with `data-*`. The documentation uses KumbiaCSS and the same JavaScript served for download.

## Build and preview

```sh
python -m pip install -r requirements.txt
python build.py
php -S 127.0.0.1:8080 -t web
```

Open http://127.0.0.1:8080/. Pygments highlights HTML and JavaScript when generating the static pages. The browser does not load a highlighter; PHP is only used for the stateless AJAX examples. No application database is involved.

## Source and compatibility

The portable surface comes from ROLEplus Componentes v2.5, with fetch cancellation/raw response support and native visibility from Fichas. The source is split by responsibility under `src/`: requests, effects, scrolling, actions and boot/API. MTGsearch's jQuery adapter and ROLEplus Editor's autosave are not included. See Migration in the docs for the explicit changes from the project forks.

JavaScript in this site is external. For the unmodified project forks, keep using their own files until they are explicitly migrated.

## Browser checks

Install the optional test dependency with `python -m pip install -r tests/requirements.txt`, then run `python tests/browser.py http://127.0.0.1:8080 "path/to/chrome"` while the preview is running.
