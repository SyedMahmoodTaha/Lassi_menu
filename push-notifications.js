const homeAlerts = document.querySelector('#home-offer-alerts');
const homeButton = document.querySelector('#get-offer-alerts');
const profileButton = document.querySelector('#toggle-offer-alerts');
const homeStatus = document.querySelector('#home-offer-alerts-status');
const profileStatus = document.querySelector('#profile-offer-alerts-status');
const subscribedKey = 'lassi-shop-offer-alerts-subscribed';
const promptCompletedKey = 'lassi-shop-offer-alerts-prompt-completed';
const sdkBaseUrl = 'https://www.gstatic.com/firebasejs/10.14.1/';
let firebaseSdkPromise;
let messaging;
let isSubscribed = false;
let isSupported = false;

function setStatus(message) {
  homeStatus.textContent = message;
  profileStatus.textContent = message;
}

function setControlsDisabled(disabled) {
  homeButton.disabled = disabled;
  profileButton.disabled = disabled;
}

function updateSubscriptionUI() {
  const promptCompleted = localStorage.getItem(promptCompletedKey) === 'true';
  homeAlerts.hidden = promptCompleted;
  profileButton.textContent = isSubscribed ? 'Turn off offer alerts' : 'Turn on offer alerts';
  profileButton.setAttribute('aria-pressed', String(isSubscribed));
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
    isSupported = false;
    setControlsDisabled(true);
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
  isSupported = true;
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

async function turnOnOfferAlerts() {
  if (needsHomeScreenInstall()) {
    setStatus('On iPhone, add this site to your Home Screen, then open it to turn on alerts.');
    return;
  }
  if (Notification.permission === 'denied') {
    setStatus('Notifications are blocked. Allow them in your browser site settings to get alerts.');
    setControlsDisabled(true);
    return;
  }

  setControlsDisabled(true);
  try {
    const permission = Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission();
    if (permission !== 'granted') {
      setStatus('Notifications were not allowed. You can enable them in your browser settings.');
      setControlsDisabled(Notification.permission === 'denied');
      return;
    }
    if (!messaging && !await initializeMessaging()) return;

    const token = await getMessagingToken();
    if (!token) throw new Error('Firebase did not return a messaging token.');
    isSubscribed = true;
    localStorage.setItem(subscribedKey, 'true');
    localStorage.setItem(promptCompletedKey, 'true');
    updateSubscriptionUI();
    setStatus('Offer alerts are on. Manage them from Profile.');
    setControlsDisabled(false);
  } catch (error) {
    console.error('Offer alert subscription failed:', error);
    setStatus('Could not turn on offer alerts. Check your connection and try again.');
    setControlsDisabled(false);
  }
}

async function turnOffOfferAlerts() {
  setControlsDisabled(true);
  try {
    const { messagingSdk } = await loadFirebaseSdk();
    await messagingSdk.deleteToken(messaging);
    isSubscribed = false;
    localStorage.removeItem(subscribedKey);
    updateSubscriptionUI();
    setStatus('Offer alerts are off. You can turn them on again from Profile.');
  } catch (error) {
    console.error('Offer alert unsubscribe failed:', error);
    setStatus('Could not turn off offer alerts. Please try again.');
  } finally {
    setControlsDisabled(!isSupported || Notification.permission === 'denied');
  }
}

async function toggleOfferAlerts() {
  if (isSubscribed) {
    await turnOffOfferAlerts();
    return;
  }
  await turnOnOfferAlerts();
}

async function initializeOfferAlerts() {
  homeButton.addEventListener('click', () => { void turnOnOfferAlerts(); });
  profileButton.addEventListener('click', () => { void toggleOfferAlerts(); });
  updateSubscriptionUI();

  if (!window.isSecureContext) {
    setControlsDisabled(true);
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
    setControlsDisabled(true);
    setStatus('Offer alerts are not supported by this browser.');
    return;
  }
  if (Notification.permission === 'denied') {
    setControlsDisabled(true);
    setStatus('Notifications are blocked. Allow them in your browser site settings to get alerts.');
    return;
  }

  if (!await initializeMessaging()) return;
  if (Notification.permission === 'granted'
    && localStorage.getItem(subscribedKey) === 'true') {
    try {
      const token = await getMessagingToken();
      if (token) {
        isSubscribed = true;
        localStorage.setItem(promptCompletedKey, 'true');
        updateSubscriptionUI();
        setStatus('Offer alerts are on. Manage them from Profile.');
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
