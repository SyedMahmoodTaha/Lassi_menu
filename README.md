# Lassi Shop menu app

This branch intentionally shows a maintenance page instead of the ordering menu. The menu app remains available on its regular branch.

This is a static, mobile-first English menu for GitHub Pages, with optional Firebase Hosting deployment. It uses a responsive product grid alongside the category rail, sends orders to the shop's WhatsApp number, and can be installed from the browser when served over HTTPS.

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

For a printable step-by-step guide, see [Adding Menu Items and Photos](<./Lassi Shop - Add Menu Items and Photos.pdf>).

## Add product photos

To add a default photo, add its relative path in the item's `image` property. To change the photo when a variation is selected, add an `image` property to that option instead. Upload each image file to `pictures/` and commit the files and menu changes. A variation without its own `image` uses the item's default photo.

For faster loading, menu photos are resized to at most 640x640 pixels and compressed in `pictures/`. Use similarly sized WebP images for new menu photos where possible.

For example, upload `pictures/mango-lassi.jpg` and add `"image": "pictures/mango-lassi.jpg"` to the Mango Lassi object in `menu.json`. For a variation, add `"image": "pictures/strawberry-scoop.jpg"` to that option object. Use the exact spelling and capitalization of each filename. Until a photo is uploaded, its category emoji remains visible.

To show a video in the full-page item view, upload a short, compressed, fast-start MP4 (H.264) video and add a `"video"` path to the item. Keep mobile clips around 960x540 and remove audio tracks when they are not needed. A variation can have its own `"video"` path; otherwise it uses the item's video. Videos play muted in the full-page view only; tap/click the video to toggle playback. Native playback controls and fullscreen are hidden, and the item's photo is used as the poster and fallback. Menu cards continue to use photos.

Selecting a product card opens a full-page item view with its photo or video, configured variations, details, and an optional note for the kitchen. The Back button, Escape, device/browser Back action, or a supported browser back-swipe returns to the menu at its previous scroll position. The Add to order button morphs into quantity controls after the first add. The note is included with the item in the cart, WhatsApp order, and saved reorder history. Cart lines show clear unit and line prices with aligned quantity and remove controls. The cart dialog includes a Clear cart button with confirmation. Checkout includes the item count and subtotal; delivery checkout also notes that orders should be around ₹200 and delivery charges are extra. This note is informational and does not calculate or add delivery charges. The WhatsApp message keeps its original format and labels kitchen notes separately as “Chef note.”

## Optional local profile and Reorder

On the first visit, customers see a sign-up screen where they can save a name, phone number, and address on the device, or choose **Skip for now** to continue as a guest. This is a local profile, not an online account; no password is needed. The choice to skip is remembered in the browser. Phone fields accept up to 10 numeric digits and require a complete 10-digit number when saved or ordered. The cart, checkout, profile, and Reorder screens prevent the page behind them from scrolling and restore its previous position when closed. Profile details and Reorder history open on separate screens. Recent-order cards show compact summaries; reviewing one opens a preview with item photos, variations, quantities, and current prices. Reordering replaces the current cart only after confirmation. Up to 10 recent order attempts and any saved profile are stored in the browser's IndexedDB on that device only; there is no sign-in, cloud backup, or cross-device sync. History displays item names, variations, and quantities for guest and profile orders. When a valid checkout is handed off to WhatsApp, the app clears the cart and closes checkout while starting to save the order attempt; the browser may interrupt that save, and the app cannot confirm whether a message was sent or an order was completed. Reorder uses current menu items and prices, skipping items or options that are no longer available. Customers can clear order history from the app; deleting a profile also clears its saved order history. Clearing browser/site data or removing the app may erase this local data.

## Configure and publish

- Set `whatsapp` in `menu.json` to the shop's international phone number using digits only, including the country code.
- The `seasonalOffer` settings in `menu.json` control the Christmas banner above Combo Offers. Set `revealAt` to the desired date and time (including a timezone, such as `2026-12-25T00:00:00+05:30`). The `backgroundImage` is the countdown artwork, and the `image` stays hidden until the timer ends. Upload the revealed offer photo to `pictures/christmas-special.webp`, or change the `image` path to match your file. When the countdown ends, **Order Now** scrolls to the Combo Offers menu.
- Customers first see **Get offer alerts** on the menu. Permission is requested only after tapping it. Once subscribed, the menu prompt is hidden and alerts can be turned off or back on from **Profile**; the initial prompt stays dismissed after the customer first subscribes. Turning alerts off deletes this browser's FCM token; it does not revoke the browser's notification permission. The alert control is omitted from the initial profile sign-up screen. On iPhone, the site must first be added to the Home Screen and opened as an installed app. Firebase web config and the public VAPID key are in `firebase-config.js`; these are public client settings, not service-account credentials. Do not add a service-account key to the site.
- For troubleshooting and step-by-step Firebase Console instructions, see [Firebase Push Notifications Guide](./Firebase%20Push%20Notifications%20Guide.pdf).
- To test a notification, deploy to HTTPS, tap **Get offer alerts** in the browser you want to test, and allow notifications. In that browser's DevTools Console, run:

  ```js
  const appSdk = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js');
  const messagingSdk = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging.js');
  const app = appSdk.getApps().find(candidate => candidate.name === '[DEFAULT]')
    || appSdk.initializeApp(window.LASSI_FIREBASE_CONFIG);
  const registration = await navigator.serviceWorker.ready;
  const token = await messagingSdk.getToken(messagingSdk.getMessaging(app), {
    vapidKey: self.LASSI_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration
  });
  console.log(token);
  ```

  In Firebase Console, expand **DevOps & engagement** in the left navigation and open **Messaging** (not **Project settings → Cloud Messaging**). Create a **Notifications** campaign, enter a title and message, and use **Send test message** with that token. Keep the subscribed site open for a foreground test, or close/minimize it for a background test. Each browser installation has its own token.
- To schedule an offer, create a **Notifications** campaign in Firebase Console, set its title, message, and optional image, select the web app's eligible audience, choose **Schedule**, and set the delivery date and time before publishing. Firebase Console audience campaigns require a selectable audience for the web app (typically Firebase Analytics). If the Console does not offer a web audience, Firebase Console alone cannot broadcast/schedule to every opted-in web browser: each installation has a separate token, and collecting or broadcasting to all of them requires a recipient-list/backend or Analytics audience. This app intentionally adds no backend, Cloud Functions, or topic-subscription service.
- Publish the repository root with GitHub Pages; the app is served from the repository URL.
- To also publish at a Firebase `web.app` URL with automatic GitHub deployments, follow [Firebase Hosting setup](./Firebase%20Hosting%20Setup.pdf). The repository includes `firebase.json`; connect the Firebase project and GitHub repository once, then pushes to the selected production branch deploy the site.
- Use the browser's own **Install app** option on Android/desktop, or Safari's **Share → Add to Home Screen** on iPhone. Installation is not available from a `file://` URL.
- Menu changes are fetched from the network when the app opens and when it returns to the foreground or reconnects, so reinstalling is not needed to see updated prices. Service-worker updates are checked at launch, every five minutes while the app is visible, and when it resumes or reconnects; the page reloads when a new worker takes control.
- Service-worker updates download a fresh app shell, activate immediately, remove the previous app-shell cache, and reload open clients. The image cache removes images no longer used by the menu, keeps only one cached version per image path, and is capped at 128 entries. Video and byte-range requests bypass the service-worker cache so MP4 streaming works correctly.
- Product images are cached after they load. On later visits, a cached image is shown immediately while the app checks for a newer copy in the background. On a first visit, the category placeholder remains visible until the image downloads.
- A theme button switches between light and dark mode. The selection is saved in the browser.
- The December seasonal theme is isolated in `december-theme.css` and `december-theme.js` and activates automatically during December without changing the saved light/dark preference. It adds animated snow, disabled for reduced-motion preferences. To remove it, delete those two files and their stylesheet/script tags in `index.html`.
- An in-page install suggestion appears each time the site opens in a browser unless it is already running as an installed app. Tapping **Install app** opens an **Install app / Cancel** confirmation. Choosing **Install app** starts the browser's native installation prompt when supported. Browsers that do not expose a native prompt show platform-specific steps instead. Browsers decide when their native prompt is available, so it cannot be forced on page load. On Brave, use the browser menu's **Install app** or **Add to Home screen** option when available; on iPhone, open the page in Safari and use **Share → Add to Home Screen**.

For a local preview, run `python3 -m http.server 8000` from the repository root and open `http://localhost:8000/`.
