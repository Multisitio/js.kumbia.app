# KumbiaJS

- Use the existing KumbiaCSS navigation, visual tokens and native controls; verify the rendered docs at phone and desktop widths.
- Use semantic HTML. Do not add `div` wrappers, authored inline styles, inline scripts or event attributes. Demo behavior comes from the same external distribution offered to readers.
- Keep this vanilla and declarative: no jQuery, third-party client libraries, optional chaining or nullish coalescing. Keep the public attribute spellings documented and test working examples.
- Keep app-only integrations in their apps. Never deploy from a working directory containing unrelated files. Review the exact release and verify the site and download after publishing.
- Do not add the password-visibility feature until the existing library has been broken down and documented.

## Lessons

- ROLEplus Componentes is the shared v2.5 baseline. Fichas contains useful native visibility and fetch changes. Editor's autosave and MTGsearch's jQuery bindings are app-specific, not requirements for this library.
- Exercise form validation, retries, keyboard submission and dynamically inserted controls. A shorter example does not count if the reader cannot try it.
- Treat fetched fragments as trusted, server-rendered, same-origin content. Removing scripts and inline handlers does not safely turn arbitrary user-supplied HTML into a template.

- KumbiaCSS gives fieldsets zero padding by default. In the docs, follow the spacing of the KumbiaCSS Dialog examples without changing the shared framework. Highlight the original snippets at build time; keep the copied text intact and the browser free of highlighting dependencies.

- Use Pygments during the Python build, and data-token for colored code. Keep browser checks separate from the build and deploy no highlighting dependency.

- Keep documentation demos under /demos: XAMPP reserves /examples for its Tomcat proxy. Do not change global Apache routing just to run these examples.

- KumbiaJS 3 uses one attribute per family. The operation comes first; fields with commas use a quoted argument. Do not add a per-operation alias or interpret 2.x syntax in 3.x.
- Keep the 2.x release separate. Verify links, native form semantics, stale searches, controls added by AJAX and a real editable password field through the local documentation before committing. Do not treat clipboard or share mocks as operating system verification.

- Publish the versioned download before matching docs; the unversioned public script and old demo URLs still belong to 2.6.0. Do not overwrite them when publishing a major version.

- For a field with a trailing icon, use adjacent controls in KumbiaCSS data-field-group and check the seam at phone and desktop sizes. Do not isolate the button in another row or restyle either control.

- Use the KumbiaCSS floating label pattern for text fields: span first, editable input with a placeholder in the label, and any separate button outside the label. Verify empty, focused and populated states.

- Monochrome decorative icons match the field's theme text token. Check both light and dark themes; do not hardcode gray in visible icon paint.


- Put shared control styling in KumbiaCSS first. Do not copy its focus rule into documentation or projects.

- Default the documentation to yellow on the root HTML element. Use the existing KumbiaCSS palette; do not set a color in the library or in consuming projects.

- Channels share one connection per stream URL. Recover state on reconnect; never assume append can replay without an application cursor. Keep channel and fragment permissions server-side.

- Match the headings in the Kumbia family: Use a decorative pointing hand before page titles and a downward hand only to lead into an example. Check that the mark stays beside the Introduction title on mobile.

- The downloadable channel demo and its displayed PHP come from the same source. Publish the ZIP as a static download, never the PHP demo as a public write endpoint.

- Generate the sitemap and Markdown reference from the same public documentation records and published version. A guide-only update must not change any runtime download.

- Display example source as a standalone code[data-language], including in accordions. Rely on KumbiaCSS for wrapping; no local white-space or overflow override.

- Give each documented operation its own page, with syntax, arguments, result, errors and example. The family guides are the parents and each operation is a semantically nested child; keep the existing demos and names intact. Test the menu in the browser without altering the runtime downloads.

- Reference family headings are a single link, including the arrow. Generate the expanded family on its page or a method page; hide inactive child lists. Keep individual methods and family URLs. When revealing the active page, scroll the menu only so deep links and the quick-start anchor keep their position.

- Separate DOM filtering from AJAX search. Local `data-filter: text` must not send requests or intercept Enter; verify the example with dynamically inserted controls and do not unhide rows hidden by the page.

- File pickers use data-files with a native FileList. Keep temporary previews separate from server media, revoke their object URLs and retain server-side validation. Verify local selection, dropping, removal and form reset.

- Build the channel ZIP and displayed PHP from the same templates and current bundle version. Test the extracted ZIP on a concurrent PHP server in two tabs, including reconnection. The unversioned script stays at 2.6.0; verify it and previous releases are not altered.

- Derive previous/next links from the same reference section order as the sidebar; do not reinsert guide pages or sort method pages into that sequence. Use a single changelog file linked from the web and repository; do not renumber unchanged JS for documentation edits.

- Versioned minified downloads: Build from the exact published source with
  rJSmin 1.2.3, retaining license comments. Verify browser behavior and the
  public JS response by hash; do not overwrite the unminified release.

- Use kumbia-<version>.min.js as the canonical minified CDN URL, with no
  cache-busting query string. Keep already-published aliases compatible.
