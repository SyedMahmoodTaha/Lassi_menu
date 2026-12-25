const button = document.querySelector('#get-offer-alerts');
const status = document.querySelector('#offer-alerts-status');
const subscribedKey = 'lassi-shop-offer-alerts-subscribed';
const sdkBaseUrl = 'https://www.gstatic.com/firebasejs/10.14.1/';
let firebaseSdkPromise;
let messaging;

function setStatus(message) {
  status.textContent = message;
}

function isAppleMobile() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}

function needsHomeScreenInstall() {
  return isAppleMobile() && !isInstalled();
}

function loadFirebaseSdk() {
  if (!firebaseSdkPromise) {
    firebaseSdkPromise = Promise.all([
      import(`${sdkBaseUrl}firebase-app.js`),
      import(`${sdkBaseUrl}firebase-messaging.js`)
    ]).then(([appSdk, messagingSdk]) => ({ appSdk, messagingSdk }))
      .catch(error => {
        firebaseSdkPromise = undefined;
        throw error;
      });
  }
  return firebaseSdkPromise;
}

async function initializeMessaging() {
  const { appSdk, messagingSdk } = await loadFirebaseSdk();
  if (!await messagingSdk.isSupported()) {
    button.disabled = true;
    setStatus('Offer alerts are not supported by this browser.');
    return false;
  }
  const app = appSdk.getApps().find(candidate => candidate.name === '[DEFAULT]')
    || appSdk.initializeApp(window.LASSI_FIREBASE_CONFIG);
  messaging = messagingSdk.getMessaging(app);
  messagingSdk.onMessage(messaging, payload => {
    const notification = payload.notification || {};
    const data = payload.data || {};
    const requestedUrl = payload.fcmOptions?.link || data.link || data.url || './';
    let url = new URL('./', window.location.href).href;
    try {
      const candidate = new URL(requestedUrl, window.location.href);
      const appRoot = new URL('./', window.location.href);
      if (candidate.origin === appRoot.origin && candidate.pathname.startsWith(appRoot.pathname)) {
        url = candidate.href;
      }
    } catch (error) {
      console.warn('Invalid foreground notification link; opening the menu instead.', error);
    }
    const title = notification.title || data.title || 'Lassi Shop offer';
    const options = {
      body: notification.body || data.body || 'A new offer is waiting for you.',
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      data: { url }
    };
    const image = notification.image || data.image;
    if (image) options.image = image;
    void navigator.serviceWorker.ready
      .then(registration => registration.showNotification(title, options))
      .catch(error => {
        console.error('Could not show foreground offer notification:', error);
        setStatus('A new offer arrived, but this browser could not show its notification.');
      });
  });
  return true;
}

async function getMessagingToken() {
  const { messagingSdk } = await loadFirebaseSdk();
  const registration = await navigator.serviceWorker.ready;
  return messagingSdk.getToken(messaging, {
    vapidKey: window.LASSI_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration
  });
}

async function subscribeToOffers() {
  if (needsHomeScreenInstall()) {
    setStatus('On iPhone, add this site to your Home Screen, then open it to turn on alerts.');
    return;
  }
  if (Notification.permission === 'denied') {
    setStatus('Notifications are blocked. Allow them in your browser site settings to get alerts.');
    button.disabled = true;
    return;
  }

  button.disabled = true;
  try {
    const permission = Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission();
    if (permission !== 'granted') {
      setStatus('Notifications were not allowed. You can enable them in your browser settings.');
      button.disabled = false;
      return;
    }
    if (!messaging && !await initializeMessaging()) return;

    const token = await getMessagingToken();
    if (!token) throw new Error('Firebase did not return a messaging token.');
    localStorage.setItem(subscribedKey, 'true');
    setStatus('You’re subscribed to offer alerts.');
    button.textContent = 'Offer alerts are on';
  } catch (error) {
    console.error('Offer alert subscription failed:', error);
    setStatus('Could not turn on offer alerts. Check your connection and try again.');
    button.disabled = false;
  }
}

async function initializeOfferAlerts() {
  button.addEventListener('click', () => { void subscribeToOffers(); });

  if (!window.isSecureContext) {
    button.disabled = true;
    setStatus('Offer alerts need HTTPS. Open the published site using its secure https:// address.');
    return;
  }
  if (needsHomeScreenInstall()) {
    setStatus('On iPhone, add this site to your Home Screen before turning on alerts.');
    return;
  }
  if (!('Notification' in window)
    || !('serviceWorker' in navigator)
    || !('PushManager' in window)) {
    button.disabled = true;
    setStatus('Offer alerts are not supported by this browser.');
    return;
  }
  if (Notification.permission === 'denied') {
    button.disabled = true;
    setStatus('Notifications are blocked. Allow them in your browser site settings to get alerts.');
    return;
  }

  if (!await initializeMessaging()) return;
  if (Notification.permission === 'granted'
    && localStorage.getItem(subscribedKey) === 'true') {
    try {
      const token = await getMessagingToken();
      if (token) {
        setStatus('You’re subscribed to offer alerts.');
        button.textContent = 'Offer alerts are on';
        button.disabled = true;
        return;
      }
      localStorage.removeItem(subscribedKey);
    } catch (error) {
      console.error('Could not verify the offer alert subscription:', error);
      setStatus('Could not check your offer alert subscription. Tap to try again.');
    }
  }
}

void initializeOfferAlerts().catch(error => {
  console.error('Offer alert setup failed:', error);
  setStatus('Offer alerts are unavailable right now. Check your connection and try again.');
});
