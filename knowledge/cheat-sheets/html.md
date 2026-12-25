# HTML — Cheat Sheet

> **In one line:** HTML gives a page its structure and meaning: headings, text, links, images, forms.

## Document structure

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My page</title>
</head>
<body> … </body>
</html>
```
- **`<!DOCTYPE html>`** — use modern browser rules.
- **viewport meta** — makes the page fit phone screens.
- **`lang`** — helps screen readers and translation.

> **Example** A product page uses `<title>Notebook</title>` for the browser tab and `<h1>Notebook</h1>` for the visible heading.

## Semantic HTML

Tags that say *what* the content is, not just how it looks.
- `header`, `nav`, `main`, `article`, `section`, `aside`, `footer`.
- **Why** — screen readers, search engines and other developers understand the page.
- One `<h1>` per page; don't skip heading levels.

> **Example** Use a link to open a receipt and a button to confirm payment. Each provides the expected keyboard behavior.

## Block and inline layout

- **Block** (`div`, `p`, `h1`, `section`) — starts on a new line, full width.
- **Inline** (`span`, `a`, `strong`) — sits inside text; width/height don't apply.
- **inline-block** — inline, but width/height work.

> **Example** An address can start a new block. Wrap just the postal code in `<span>` to highlight it within the line.

## Forms and validation

```html
<form action="/login" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>
  <button type="submit">Log in</button>
</form>
```
- Input types: `email`, `number`, `date`, `password`, `checkbox`, `radio`, `file`.
- Built-in checks: `required`, `min`, `max`, `pattern`.
- **GET** puts data in the URL (search). **POST** sends it in the body (login, create).
- Every input needs a `<label>`.

> **Example** A signup form uses `<input type="email" required>` to flag a missing address before submission. The server validates it again.

## Accessible controls

- Use real elements: `<button>`, not a clickable `<div>`.
- Images need `alt` text (`alt=""` for decoration).
- Everything should work with the keyboard (Tab, Enter, Space).
- **ARIA** (`aria-label`, `role`) — only when plain HTML can't say it.

> **Example** A delete button that only shows a bin icon needs an accessible name such as `aria-label="Remove notebook"`.

## Loading scripts and images

- `<script>` — stops the page while it loads and runs.
- `<script defer>` — loads in the background, runs after the page, in order.
- `<script async>` — loads in the background, runs as soon as it's ready.
- `<img loading="lazy" width="400" height="300">` — load later; reserve space.
- `srcset` — let the browser pick the right image size.

> **Example** Reserve space for the product photo so the Buy button stays in place while the image downloads.
