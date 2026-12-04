# Lassi Shop menu app

This is a static, mobile-first menu for GitHub Pages. It keeps the category rail and two-column product layout, sends orders to the shop's WhatsApp number, and can be installed from the browser when served over HTTPS. Customers can switch between English (default), Kannada, and Dakhni Urdu.

## Menu items and variations

The source `Menu.csv` is imported into `menu.json`, except for the intentionally omitted Chocolate category: regular items become menu cards, while CSV rows marked `variation` become selectable options (for example, pizza sizes) with their own prices. When adding an item manually, add it to the correct category's `items` array. Use an `options` array when choices have different prices. Use a unique, readable kebab-case ID based on the item name, and prefix option IDs with the item ID (for example, `sample-pizza-small`).

Categories are visible by default. Set `"visible": false` on a category to hide it from the category list and menu; set `"visible": true` to show it. Use unquoted JSON booleans. Today's Offers is hidden by default.

Set each item's `dietary` value to `veg` or `non-veg` in `menu.json` to make it appear under the matching dietary filter.

```json
{
  "id": "sample-pizza",
  "name": "Sample Pizza",
  "price": null,
  "description": "Pizza description",
  "options": [
    { "id": "sample-pizza-small", "name": "Small", "price": 160 },
    { "id": "sample-pizza-large", "name": "Large", "price": 250 }
  ]
}
```

Translate new item/category text in both `locales/kn.json` and `locales/ur.json`, using the item and category IDs/names from `menu.json`. English remains the source/default language.

For a printable step-by-step guide, see [Adding Menu Items and Photos](<./Lassi Shop - Add Menu Items and Photos.pdf>).

## Add product photos

To add a default photo, add its relative path in the item's `image` property. To change the photo when a variation is selected, add an `image` property to that option instead. Upload each image file to `pictures/` and commit the files and menu changes. A variation without its own `image` uses the item's default photo.

For example, upload `pictures/mango-lassi.jpg` and add `"image": "pictures/mango-lassi.jpg"` to the Mango Lassi object in `menu.json`. For a variation, add `"image": "pictures/strawberry-scoop.jpg"` to that option object. Use the exact spelling and capitalization of each filename. Until a photo is uploaded, its category emoji remains visible.

## Optional local profile and Reorder

Customers can continue ordering as guests or save a name, phone number, and address in an optional profile. Profile details and Reorder history open on separate screens. Selecting a saved order opens a preview with item photos, variations, quantities, and current prices before it is added to the cart. Up to 10 recent order attempts and any saved profile are stored in the browser's IndexedDB on that device only; there is no sign-in, cloud backup, or cross-device sync. History displays item names, variations, and quantities for guest and profile orders. When continuing to WhatsApp, the app starts saving the order attempt while redirecting; the browser may interrupt that save, and the app cannot confirm whether a message was sent or an order was completed. Reorder uses current menu items and prices, skipping items or options that are no longer available. Customers can clear order history from the app; deleting a profile also clears its saved order history. Clearing browser/site data or removing the app may erase this local data.

## Configure and publish

- Set `whatsapp` in `menu.json` to the shop's international phone number using digits only, including the country code.
- Publish the repository root with GitHub Pages; the app is served from the repository URL.
- Use the browser's own **Install app** option on Android/desktop, or Safari's **Share → Add to Home Screen** on iPhone. Installation is not available from a `file://` URL.
- When the app is resumed, it checks for service-worker updates and reloads once if a new worker takes control.
- An in-page install suggestion appears each time the site opens in a browser unless it is already running as an installed app. Tapping **Install app** opens an **Install app / Cancel** confirmation. Choosing **Install app** starts the browser's native installation prompt when supported. If native installation is unavailable, the app shows a short unavailable message instead of platform instructions. Browsers decide when their native prompt is available, so it cannot be forced on page load. On Chrome, users can also choose **Install app** or **Install page as app** from the browser menu; on iPhone, use Safari's **Share → Add to Home Screen**.

For a local preview, run `python3 -m http.server 8000` from the repository root and open `http://localhost:8000/`.
