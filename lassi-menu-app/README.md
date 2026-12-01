# Lassi Shop menu app

This is a static, mobile-first menu for GitHub Pages. It keeps the original category rail and two-column product layout, sends completed orders to the shop's WhatsApp number, and can be installed from the browser when served over HTTPS.

For a printable step-by-step guide, see [Adding Menu Items and Photos](<./Lassi Shop - Add Menu Items and Photos.pdf>).

## Add product photos

1. Put each image file in `pictures/` (for example, `pictures/mango-lassi.jpg`).
2. In `menu.json`, add the relative path to that item's `"image"` property, for example `"image": "pictures/mango-lassi.jpg"`.
3. Commit both `menu.json` and the image in `pictures/` to GitHub.

For example, to add a photo to Mango Lassi, update its item in `menu.json`:

```json
{ "id": "mango-lassi", "name": "Mango Lassi", "price": 60, "description": "Curd, mango pulp, sugar", "image": "pictures/mango-lassi.jpg" }
```

## Configure and publish

- Set `whatsapp` in `menu.json` to the shop's international phone number using digits only, including the country code.
- Publish the repository with GitHub Pages. Keep this folder's files together; the app can be opened at `/lassi-menu-app/` when Pages serves the repository root.
- Use the browser's own **Install app** option on Android/desktop, or Safari's **Share → Add to Home Screen** on iPhone. Installation is not available from a `file://` URL.

For a local preview, run `python3 -m http.server 8000` from the repository root and open `http://localhost:8000/lassi-menu-app/`.
