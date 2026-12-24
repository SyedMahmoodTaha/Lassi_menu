const $ = selector => document.querySelector(selector);
const dialog = $('#dialog');
const dialogContent = $('#dialog-content');
const profileDialog = $('#profile-dialog');
const profileDialogContent = $('#profile-dialog-content');
const reorderDialog = $('#reorder-dialog');
const reorderDialogContent = $('#reorder-dialog-content');
const itemPage = $('#item-page');
const itemPageContent = $('#item-page-content');
const menuRoot = $('#menu');
const cart = new Map();
const selectedOptions = new Map();
const preloadingMenuImages = new Map();
let seasonalOfferCountdownInterval = null;
let itemPageScrollY = 0;
let itemPageSourceCard = null;
let itemPageHistoryEntry = null;
let itemPageHistorySequence = 0;
let itemPageClosePending = false;
let dialogScrollY = 0;

function lockDialogBackground() {
  if (document.body.classList.contains('dialog-open')) return;
  dialogScrollY = window.scrollY;
  document.body.style.setProperty('--dialog-scroll-top', `-${dialogScrollY}px`);
  document.documentElement.classList.add('dialog-open');
  document.body.classList.add('dialog-open');
}

function unlockDialogBackground() {
  if (!document.body.classList.contains('dialog-open')) return;
  if ([dialog, profileDialog, reorderDialog].some(targetDialog => targetDialog.open)) return;
  document.body.classList.remove('dialog-open');
  document.documentElement.classList.remove('dialog-open');
  document.body.style.removeProperty('--dialog-scroll-top');
  window.scrollTo(0, dialogScrollY);
}

function closeItemPage() {
  if (itemPage.hidden) return;
  itemPage.querySelectorAll('video').forEach(video => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
  itemPage.hidden = true;
  document.body.classList.remove('item-page-open');
  window.scrollTo(0, itemPageScrollY);
  itemPageSourceCard?.focus({ preventScroll: true });
  itemPageSourceCard = null;
  itemPageHistoryEntry = null;
  itemPageClosePending = false;
}

function requestItemPageClose() {
  if (itemPage.hidden || itemPageClosePending) return;
  if (itemPageHistoryEntry !== null && history.state?.lassiShopItemPage === itemPageHistoryEntry) {
    itemPageClosePending = true;
    history.back();
    return;
  }
  closeItemPage();
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !itemPage.hidden) requestItemPageClose();
});
window.addEventListener('popstate', () => {
  if (!itemPage.hidden) closeItemPage();
});
[dialog, profileDialog, reorderDialog].forEach(targetDialog => {
  targetDialog.addEventListener('close', unlockDialogBackground);
});
profileDialog.addEventListener('close', () => {
  if (!profileOnboardingOpen) return;
  profileOnboardingOpen = false;
  completeProfileOnboarding();
});

const copy = {
    all: 'All', search: 'Search the menu', clearSearch: 'Clear search', categories: 'Menu categories',
    dietaryFilter: 'Dietary filter', allItems: 'All items', veg: 'Veg', nonVeg: 'Non-Veg',
    tagline: 'Fresh, fast & tasty',
    switchToDark: 'Switch to dark mode', switchToLight: 'Switch to light mode',
    installPromptTitle: 'Install the Lassi Shop app',
    installPromptMessage: 'Add it to your home screen for quick access.',
    installApp: 'Install app', dismissInstallPrompt: 'Dismiss install suggestion',
    installConfirmTitle: 'Install app?',
    installConfirmMessage: 'Would you like to install the Lassi Shop app?',
    installIosFallback: 'Automatic installation is not supported here. Open this page in Safari, tap Share, then choose Add to Home Screen.',
    installAndroidFallback: 'Automatic installation is not available here. Open the browser menu (⋮) and choose Install app or Add to Home screen.',
    installDesktopFallback: 'Automatic installation is not available here. Open the browser menu and choose Install app or Install page as app.',
    installGenericFallback: 'Automatic installation is not available here. Look for Install app or Add to Home screen in your browser menu.',
    noResults: 'No menu items match the selected filters.', searchHint: 'Try a shorter search or check the spelling.', add: 'Add',
    profile: 'Profile', createLocalProfile: 'Create local profile', editLocalProfile: 'Edit local profile',
    signUp: 'Sign up', signUpHelp: 'Save your details on this device for faster checkout. No account or password is needed.',
    skipSignUp: 'Skip for now',
    saveProfile: 'Save profile', deleteProfile: 'Delete local profile',
    confirmDeleteProfile: 'Delete your profile and saved order history from this device? This cannot be undone.',
    profileSaved: 'Profile saved on this device.', profileNameRequired: 'Enter your name.',
    profilePhoneInvalid: 'Enter a valid 10-digit phone number.',
    localDataUnavailable: 'Local profile storage is unavailable in this browser.',
    clearCart: 'Clear cart', confirmClearCart: 'Remove all items from your cart?',
    recentOrders: 'Recent orders',
    noRecentOrders: 'No orders saved on this device yet. Orders you place here will appear here.',
    clearOrderHistory: 'Clear history',
    confirmClearOrderHistory: 'Clear all recent orders saved on this device?',
    orderHistoryCleared: 'Order history cleared.',
    reorder: 'Reorder', reorderHelp: 'Choose a saved order to add its current items to your cart.',
    viewOrder: 'Review order', moreItems: 'more items', orderPreview: 'Order preview', backToOrders: 'Back to orders',
    itemUnavailable: 'No longer available', priceUnavailable: 'Price unavailable',
    price: 'Price',
    reorderReplaceCart: 'Replace your current cart with this saved order?',
    reorderSkipped: 'Some items or options are no longer available and were skipped.',
    reorderNoneAvailable: 'None of the saved items are available now.',
    viewDetails: 'View item details', details: 'Details',
    playVideo: 'Play video', pauseVideo: 'Pause video',
    closeItemDetails: 'Close item details',
    quantity: 'Quantity',
    decreaseItemQuantity: 'Decrease quantity',
    increaseItemQuantity: 'Increase quantity',
    noteForChef: 'Note for chef (optional)',
    chefNoteLabel: 'Chef note',
    notePlaceholder: 'Less sugar, no ice, extra dry fruits...',
    addToOrder: 'Add to order',
    orderHistorySaveFailed: 'Could not save this order for Reorder. It will still open in WhatsApp.',
    chooseOption: 'Choose an option', chooseShort: 'Choose', item: 'item', items: 'items',
    ready: 'Ready to order on WhatsApp', placeOrder: 'Place order',
    viewCart: 'View cart', yourCart: 'Your cart', cartEmpty: 'Your cart is empty.',
    cartHelp: 'Review items and quantities before placing your order.',
    subtotal: 'Subtotal', each: 'each', remove: 'Remove', continueShopping: 'Continue shopping',
    orderTitle: 'Your details', orderHelp: 'Your order will open in WhatsApp so you can send it to the shop.',
    orderType: 'Order type', delivery: 'Delivery', takeaway: 'Takeaway',
    name: 'Name', nameOptional: 'Name (optional)', yourName: 'Your name', phone: 'Phone number',
    yourPhone: 'Your phone number', address: 'Delivery address',
    addressPlaceholder: 'House number, street, area', cancel: 'Cancel',
    continueWhatsApp: 'Continue to WhatsApp', invalidPhone: 'Enter a valid 10-digit phone number.',
    invalidDeliveryDetails: 'Enter a valid 10-digit phone number and delivery address.',
    missingShopPhone: 'The shop WhatsApp number is missing or invalid in menu.json.',
    orderSummary: 'Order summary', orderIntro: 'I’d like to order:',
    customerName: 'Name', phoneLabel: 'Phone', addressLabel: 'Address',
    deliveryChargeNote: 'Delivery orders should be around ₹200; delivery charges extra.'
};
let menuData;
let selectedCategory = 'all';
let searchTerm = '';
let selectedDietary = 'all';
let searchDebounce;
let localDatabasePromise;
let localProfile = null;
let localDatabaseUnavailable = false;
let profileOnboardingOpen = false;
let deferredInstallPrompt = null;
let installPromptDismissed = false;
const LOCAL_DATABASE_NAME = 'lassi-shop-local';
const LOCAL_DATABASE_VERSION = 1;
const MAX_RECENT_ORDERS = 10;
const PROFILE_ONBOARDING_KEY = 'lassi-shop-profile-onboarding-complete';

function isProfileOnboardingComplete() {
  try {
    return localStorage.getItem(PROFILE_ONBOARDING_KEY) === 'true';
  } catch (error) {
    console.warn('Profile sign-up preference could not be read:', error);
    return false;
  }
}

function completeProfileOnboarding() {
  try {
    localStorage.setItem(PROFILE_ONBOARDING_KEY, 'true');
  } catch (error) {
    console.warn('Profile sign-up preference could not be saved:', error);
  }
}

function text(key) {
  return copy[key];
}

function normalizeSearchText(value) {
  return value.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function editDistanceWithin(left, right, limit) {
  if (Math.abs(left.length - right.length) > limit) return limit + 1;
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);

  for (let i = 1; i <= left.length; i++) {
    const current = [i];
    let rowMinimum = i;
    for (let j = 1; j <= right.length; j++) {
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + (left[i - 1] === right[j - 1] ? 0 : 1)
      );
      rowMinimum = Math.min(rowMinimum, current[j]);
    }
    if (rowMinimum > limit) return limit + 1;
    previous = current;
  }
  return previous[right.length];
}

function scoreSearchText(value, queryTokens) {
  const normalized = normalizeSearchText(value);
  const words = normalized.split(/\s+/).filter(Boolean);
  let score = 0;

  for (const queryToken of queryTokens) {
    let bestScore = 0;
    for (const word of words) {
      if (word === queryToken) bestScore = Math.max(bestScore, 100);
      else if (word.startsWith(queryToken)) bestScore = Math.max(bestScore, 80);
      else if (queryToken.length >= 4 && word.length >= 4) {
        const distanceLimit = queryToken.length >= 6 ? 2 : 1;
        const distance = editDistanceWithin(queryToken, word, distanceLimit);
        if (distance <= distanceLimit) bestScore = Math.max(bestScore, 60 - distance * 10);
      }
    }
    if (!bestScore) return -1;
    score += bestScore;
  }

  return score + (normalized.includes(queryTokens.join(' ')) ? 150 : 0);
}

function scoreMenuItem(category, item, queryTokens) {
  const fullText = [
    category.name, item.name, item.description
  ].join(' ');
  const fullScore = scoreSearchText(fullText, queryTokens);
  if (fullScore < 0) return -1;

  const titleScore = scoreSearchText(`${category.name} ${item.name}`, queryTokens);
  return fullScore + (titleScore >= 0 ? 120 : 0);
}

function menuImagePath(item, option, line = {}) {
  return option?.image || line.optionImage || item?.image || line.itemImage || '';
}

function menuVideoPath(item, option) {
  return option?.video || item?.video || '';
}

function imageSource(imagePath) {
  return imagePath.startsWith('blob:') ? imagePath : new URL(imagePath, document.baseURI).href;
}

function preloadMenuImage(imagePath) {
  if (!imagePath) return;
  const source = imageSource(imagePath);
  if (preloadingMenuImages.has(source)) return;

  const image = new Image();
  preloadingMenuImages.set(source, image);
  image.decoding = 'async';
  image.fetchPriority = 'low';
  image.addEventListener('load', () => preloadingMenuImages.delete(source), { once: true });
  image.addEventListener('error', () => preloadingMenuImages.delete(source), { once: true });
  image.src = source;
}

function updateThemeButton() {
  const themeButton = $('#theme-button');
  if (!themeButton) return;
  const isDark = document.documentElement.dataset.theme === 'dark';
  const label = isDark ? text('switchToLight') : text('switchToDark');
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
  themeButton.setAttribute('aria-pressed', String(isDark));
}

function applyTheme(theme) {
  const nextTheme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = nextTheme;
  document.documentElement.style.colorScheme = nextTheme;
  try {
    localStorage.setItem('lassi-shop-theme', nextTheme);
  } catch (error) {
    console.warn('Theme preference could not be saved:', error);
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    'content',
    nextTheme === 'dark' ? '#171214' : '#c82032'
  );
  updateThemeButton();
}

function isAppInstalled() {
  return Boolean(
    window.matchMedia?.('(display-mode: standalone)')?.matches
    || navigator.standalone === true
  );
}

function installFallbackInstructions() {
  const userAgent = navigator.userAgent || '';
  const isAppleTouchDevice = /iPhone|iPad|iPod/i.test(userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isAppleTouchDevice) return text('installIosFallback');
  if (/Android/i.test(userAgent)) return text('installAndroidFallback');
  if (/Macintosh|Windows|Linux|X11/i.test(userAgent)) return text('installDesktopFallback');
  return text('installGenericFallback');
}

function openInstallConfirmation() {
  showDialog(
    dialog,
    dialogContent,
    text('installConfirmTitle'),
    text('installConfirmMessage'),
    'dialog-title'
  );
  const status = element('p', 'dialog-status');
  status.setAttribute('role', 'alert');
  const actions = element('div', 'dialog-actions');
  actions.append(button(text('cancel'), 'button button-outline', () => dialog.close()));

  const install = button(text('installApp'), 'button button-primary', async () => {
    if (!deferredInstallPrompt) {
      status.textContent = installFallbackInstructions();
      install.disabled = false;
      return;
    }

    install.disabled = true;
    const installEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === 'accepted') {
        dialog.close();
        $('#install-prompt').hidden = true;
      } else {
        dialog.close();
      }
    } catch (error) {
      console.error('The app install prompt could not be shown:', error);
      deferredInstallPrompt = installEvent;
      status.textContent = installFallbackInstructions();
    } finally {
      install.disabled = false;
    }
  });
  actions.append(install);
  dialogContent.append(status, actions);
  dialog.showModal();
}

function initializeInstallPrompt() {
  const installPrompt = $('#install-prompt');
  const installButton = $('#install-app');
  const dismissButton = $('#dismiss-install-prompt');
  const installHelp = $('#install-prompt-help');
  installPrompt.hidden = isAppInstalled();

  installButton.addEventListener('click', openInstallConfirmation);

  dismissButton.addEventListener('click', () => {
    installPromptDismissed = true;
    installPrompt.hidden = true;
  });

  window.addEventListener('beforeinstallprompt', event => {
    if (isAppInstalled()) return;
    event.preventDefault();
    deferredInstallPrompt = event;
    if (installPromptDismissed) return;
    installHelp.hidden = true;
    installPrompt.hidden = false;
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    installPrompt.hidden = true;
  });
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(text, className, onClick) {
  const node = element('button', className, text);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

function field(labelText, value, onInput, type = 'text', placeholder = '') {
  const label = element('label', 'field', labelText);
  const input = document.createElement('input');
  input.type = type;
  input.value = value ?? '';
  input.placeholder = placeholder;
  input.addEventListener('input', () => onInput(input.value));
  label.append(input);
  return { label, input };
}

function configurePhoneInput(input, onDigits = () => {}) {
  const normalize = value => String(value || '').replace(/\D/g, '').slice(-10);
  input.maxLength = 10;
  input.inputMode = 'numeric';
  input.autocomplete = 'tel-national';
  input.value = normalize(input.value);
  onDigits(input.value);
  input.addEventListener('input', () => {
    const digits = input.value.replace(/\D/g, '').slice(0, 10);
    if (input.value !== digits) input.value = digits;
    onDigits(digits);
  });
}

function showDialog(targetDialog, content, title, helpText, titleId) {
  targetDialog.classList.remove('cart-dialog', 'checkout-dialog');
  content.replaceChildren();
  const heading = element('div', 'dialog-heading');
  const titleNode = element('h2', 'dialog-title', title);
  titleNode.id = titleId;
  heading.append(titleNode, button('×', 'icon-button', () => targetDialog.close()));
  content.append(heading);
  if (helpText) content.append(element('p', 'dialog-help', helpText));
}

function openLocalDatabase() {
  if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB is unavailable.'));
  if (localDatabasePromise) return localDatabasePromise;

  localDatabasePromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(LOCAL_DATABASE_NAME, LOCAL_DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains('profiles')) {
        database.createObjectStore('profiles', { keyPath: 'id' });
      }
      if (!database.objectStoreNames.contains('orders')) {
        const orders = database.createObjectStore('orders', { keyPath: 'id', autoIncrement: true });
        orders.createIndex('createdAt', 'createdAt');
      }
    };
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => {
        database.close();
        localDatabasePromise = undefined;
      };
      resolve(database);
    };
    request.onerror = () => {
      localDatabasePromise = undefined;
      reject(request.error || new Error('Could not open local profile storage.'));
    };
    request.onblocked = () => {
      localDatabasePromise = undefined;
      reject(new Error('Local profile storage is blocked by another open app tab.'));
    };
  });
  return localDatabasePromise;
}

function databaseTransaction(storeNames, mode, action) {
  return openLocalDatabase().then(database => new Promise((resolve, reject) => {
    const transaction = database.transaction(storeNames, mode);
    let result;
    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => reject(transaction.error || new Error('Local profile storage failed.'));
    transaction.onabort = () => reject(transaction.error || new Error('Local profile storage was interrupted.'));
    try {
      action(transaction, value => { result = value; });
    } catch (error) {
      reject(error);
      transaction.abort();
    }
  }));
}

function readLocalProfile() {
  return databaseTransaction(['profiles'], 'readonly', (transaction, setResult) => {
    const request = transaction.objectStore('profiles').get('current');
    request.onsuccess = () => setResult(request.result || null);
  });
}

function writeLocalProfile(profile) {
  return databaseTransaction(['profiles'], 'readwrite', transaction => {
    transaction.objectStore('profiles').put({ ...profile, id: 'current', updatedAt: Date.now() });
  });
}

function readRecentOrders() {
  return databaseTransaction(['orders'], 'readonly', (transaction, setResult) => {
    const request = transaction.objectStore('orders').getAll();
    request.onsuccess = () => {
      const orders = request.result.sort((left, right) =>
        right.createdAt - left.createdAt || right.id - left.id
      );
      setResult(orders.slice(0, MAX_RECENT_ORDERS));
    };
  });
}

function writeRecentOrder(lines) {
  return databaseTransaction(['orders'], 'readwrite', transaction => {
    const orders = transaction.objectStore('orders');
    const request = orders.add({ createdAt: Date.now(), lines });
    request.onsuccess = () => {
      const allOrders = orders.getAll();
      allOrders.onsuccess = () => {
        const oldOrders = allOrders.result
          .sort((left, right) => right.createdAt - left.createdAt || right.id - left.id)
          .slice(MAX_RECENT_ORDERS);
        for (const order of oldOrders) orders.delete(order.id);
      };
    };
  });
}

function deleteLocalProfileAndOrders() {
  return databaseTransaction(['profiles', 'orders'], 'readwrite', transaction => {
    transaction.objectStore('profiles').delete('current');
    transaction.objectStore('orders').clear();
  });
}

function clearRecentOrders() {
  return databaseTransaction(['orders'], 'readwrite', transaction => {
    transaction.objectStore('orders').clear();
  });
}

async function loadLocalProfile() {
  try {
    localProfile = await readLocalProfile();
    localDatabaseUnavailable = false;
  } catch (error) {
    localDatabaseUnavailable = true;
    console.error('Local profile could not be loaded:', error);
  }
}

function renderProfileButton() {
  const profileButton = $('#profile-button');
  if (!profileButton) return;
  const name = typeof localProfile?.name === 'string' ? localProfile.name.trim() : '';
  const icon = profileButton.querySelector('.profile-button-icon');
  const initial = profileButton.querySelector('.profile-button-initial');
  const hasName = Boolean(name);
  icon.toggleAttribute('hidden', hasName);
  initial.hidden = !hasName;
  initial.textContent = hasName ? Array.from(name)[0].toLocaleUpperCase() : '';
  profileButton.setAttribute('aria-label', name ? `${text('profile')}: ${name}` : text('profile'));
  profileButton.title = text('profile');
}

function currentMenuItem(itemId, includeHidden = false) {
  for (const category of menuData.categories) {
    if (!includeHidden && category.visible === false) continue;
    const item = category.items.find(entry => entry.id === itemId);
    if (item) return item;
  }
  return null;
}

function resolveCurrentOrderLine(line) {
  if (!line || typeof line.itemId !== 'string' || !Number.isSafeInteger(line.quantity) || line.quantity < 1) {
    return null;
  }
  const item = currentMenuItem(line.itemId);
  const option = item?.options?.find(candidate => candidate.id === line.optionId);
  if (!item || (line.optionId && !option) || (!line.optionId && item.options?.length)) return null;
  return { item, option };
}

function reorderSavedOrder(order, status) {
  const availableLines = [];
  let skipped = 0;
  for (const line of Array.isArray(order.lines) ? order.lines : []) {
    const resolved = resolveCurrentOrderLine(line);
    if (!resolved) {
      skipped += 1;
      continue;
    }
    availableLines.push({
      itemId: resolved.item.id,
      optionId: resolved.option?.id || '',
      quantity: line.quantity,
      note: typeof line.note === 'string' ? line.note : ''
    });
  }

  if (!availableLines.length) {
    status.textContent = text('reorderNoneAvailable');
    return;
  }
  if (cart.size && !window.confirm(text('reorderReplaceCart'))) return;

  const affectedItems = new Set(
    [...cart.values(), ...availableLines]
      .map(line => currentMenuItem(line.itemId, true))
      .filter(Boolean)
  );
  cart.clear();
  for (const line of availableLines) {
    cart.set(cartKey(line.itemId, line.optionId, line.note), line);
    if (line.optionId) selectedOptions.set(line.itemId, line.optionId);
  }
  reorderDialog.close();
  const refreshedOptionItems = new Set();
  for (const line of availableLines) {
    const item = currentMenuItem(line.itemId, true);
    if (!item?.options?.length) continue;
    updateVariationProduct(item);
    refreshedOptionItems.add(item.id);
  }
  refreshCartUI([...affectedItems].filter(item => !refreshedOptionItems.has(item.id)));
  openCartDialog(null, skipped ? text('reorderSkipped') : '');
}

async function renderRecentOrders(container, status, clearButton) {
  container.replaceChildren();
  clearButton.hidden = true;

  try {
    const orders = await readRecentOrders();
    if (!orders.length) {
      container.append(element('p', 'empty-state', text('noRecentOrders')));
      return;
    }
    clearButton.hidden = false;
    const locale = 'en-IN';
    for (const order of orders) {
      const card = element('article', 'saved-order');
      const details = element('div', 'saved-order-details');
      const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })
        .format(new Date(order.createdAt));
      const lines = (Array.isArray(order.lines) ? order.lines : []).filter(line =>
        line && typeof line.itemId === 'string' && Number.isSafeInteger(line.quantity) && line.quantity > 0
      );
      const quantity = lines.reduce(
        (total, line) => total + (Number.isSafeInteger(line?.quantity) && line.quantity > 0 ? line.quantity : 0),
        0
      );
      const heading = element('div', 'saved-order-heading');
      heading.append(
        element('strong', 'saved-order-date', date),
        element('span', 'saved-order-count', `${quantity} ${quantity === 1 ? text('item') : text('items')}`)
      );
      const itemList = element('ul', 'saved-order-items');
      for (const line of lines.slice(0, 3)) {
        const item = currentMenuItem(line.itemId, true);
        const option = item?.options?.find(candidate => candidate.id === line.optionId);
        const itemName = item ? item.name : line.itemName || line.itemId;
        const optionName = option
          ? option.name
          : line.optionName || (line.optionId ? line.optionId : '');
        const savedItem = element(
          'li',
          'saved-order-item',
          `${line.quantity} × ${itemName}${optionName ? ` · ${optionName}` : ''}`
        );
        if (typeof line.note === 'string' && line.note) {
          savedItem.append(element('small', 'saved-order-note', `${text('noteForChef')}: ${line.note}`));
        }
        itemList.append(savedItem);
      }
      if (lines.length > 3) {
        itemList.append(element('li', 'saved-order-more', `+ ${lines.length - 3} ${text('moreItems')}`));
      }
      details.append(heading, itemList);
      const review = button(text('viewOrder'), 'button button-outline saved-order-open', () => openOrderPreview(order));
      card.append(details, review);
      container.append(card);
    }
  } catch (error) {
    console.error('Recent orders could not be loaded:', error);
    status.textContent = text('localDataUnavailable');
  }
}

function openOrderPreview(order) {
  showDialog(reorderDialog, reorderDialogContent, text('orderPreview'), '', 'reorder-dialog-title');
  const back = button(text('backToOrders'), 'button button-outline order-preview-back', openReorderDialog);
  const locale = 'en-IN';
  const orderDate = new Date(order.createdAt);
  const lines = Array.isArray(order.lines) ? order.lines : [];
  const itemList = element('ul', 'order-preview-list');
  let subtotal = 0;
  let pricedLineCount = 0;

  for (const line of lines) {
    if (!line || typeof line.itemId !== 'string' || !Number.isSafeInteger(line.quantity) || line.quantity < 1) continue;
    const item = currentMenuItem(line.itemId, true);
    const option = item?.options?.find(candidate => candidate.id === line.optionId);
    const resolved = resolveCurrentOrderLine(line);
    const itemName = item ? item.name : line.itemName || line.itemId;
    const optionName = option
      ? option.name
      : line.optionName || (line.optionId ? line.optionId : '');
    const label = `${itemName}${optionName ? ` · ${optionName}` : ''}`;
    const photo = element('div', 'order-preview-photo');
    const fallback = element('span', 'order-preview-fallback', '🍽️');
    fallback.setAttribute('aria-hidden', 'true');
    photo.append(fallback);

    const imagePath = menuImagePath(item, option, line);
    if (imagePath) {
      const image = document.createElement('img');
      image.alt = label;
      image.loading = 'lazy';
      image.addEventListener('load', () => { fallback.hidden = true; });
      image.addEventListener('error', () => { image.hidden = true; });
      image.src = imageSource(imagePath);
      photo.append(image);
    }

    const details = element('div', 'order-preview-item-details');
    details.append(element('strong', 'order-preview-item-name', itemName));
    if (optionName) details.append(element('span', 'order-preview-option', optionName));
    details.append(element('span', 'order-preview-quantity', `${line.quantity} ${line.quantity === 1 ? text('item') : text('items')}`));
    if (typeof line.note === 'string' && line.note) {
      details.append(element('span', 'order-preview-note', `${text('noteForChef')}: ${line.note}`));
    }
    if (!resolved) details.append(element('span', 'order-preview-unavailable', text('itemUnavailable')));

    const rawPrice = option?.price ?? item?.price;
    const unitPrice = rawPrice === '' || rawPrice == null ? NaN : Number(rawPrice);
    const hasPrice = Number.isFinite(unitPrice) && unitPrice >= 0;
    const lineTotal = hasPrice ? unitPrice * line.quantity : null;
    if (resolved && hasPrice) {
      subtotal += lineTotal;
      pricedLineCount += 1;
    }
    const price = hasPrice
      ? `₹${unitPrice} × ${line.quantity} = ₹${lineTotal}`
      : text('priceUnavailable');
    const row = element('li', `order-preview-item${resolved ? '' : ' is-unavailable'}`);
    row.append(photo, details, element('span', 'order-preview-line-price', price));
    itemList.append(row);
  }

  if (!itemList.childElementCount) {
    itemList.append(element('li', 'empty-state', text('reorderNoneAvailable')));
  }
  const status = element('p', 'dialog-status');
  status.setAttribute('role', 'alert');
  const actions = element('div', 'order-preview-actions');
  actions.append(button(text('reorder'), 'button button-primary', () => reorderSavedOrder(order, status)));
  reorderDialogContent.append(back);
  if (Number.isFinite(orderDate.getTime())) {
    reorderDialogContent.append(element(
      'p',
      'order-preview-date',
      new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(orderDate)
    ));
  }
  reorderDialogContent.append(itemList);
  if (pricedLineCount) reorderDialogContent.append(element('p', 'order-preview-total', `${text('subtotal')}: ₹${subtotal}`));
  reorderDialogContent.append(status, actions);
}

async function openReorderDialog() {
  showDialog(reorderDialog, reorderDialogContent, text('reorder'), text('reorderHelp'), 'reorder-dialog-title');
  const status = element('p', 'dialog-status');
  status.setAttribute('role', 'alert');
  const orderHistory = element('section', 'order-history');
  const historyHeading = element('div', 'order-history-heading');
  historyHeading.append(element('h3', 'order-history-title', text('recentOrders')));
  const orderList = element('div', 'order-history-list');
  const clearOrders = button(text('clearOrderHistory'), 'button button-outline clear-history-button', async () => {
    if (!window.confirm(text('confirmClearOrderHistory'))) return;
    clearOrders.disabled = true;
    try {
      await clearRecentOrders();
      await renderRecentOrders(orderList, status, clearOrders);
      status.textContent = text('orderHistoryCleared');
    } catch (error) {
      console.error('Recent orders could not be cleared:', error);
      status.textContent = text('localDataUnavailable');
    } finally {
      clearOrders.disabled = false;
    }
  });
  clearOrders.hidden = true;
  historyHeading.append(clearOrders);
  orderHistory.append(historyHeading, orderList);
  reorderDialogContent.append(orderHistory, status);
  if (!reorderDialog.open) {
    lockDialogBackground();
    reorderDialog.showModal();
  }
  if (localDatabaseUnavailable) {
    orderList.append(element('p', 'empty-state', text('localDataUnavailable')));
  } else {
    await renderRecentOrders(orderList, status, clearOrders);
  }
}

async function openProfileDialog({ isOnboarding = false } = {}) {
  profileOnboardingOpen = isOnboarding;
  showDialog(
    profileDialog,
    profileDialogContent,
    isOnboarding ? text('signUp') : (localProfile ? text('editLocalProfile') : text('createLocalProfile')),
    isOnboarding ? text('signUpHelp') : '',
    'profile-dialog-title'
  );
  const form = document.createElement('form');
  form.className = 'order-form';
  const name = field(text('name'), localProfile?.name || '', () => {}, 'text', text('yourName'));
  name.input.required = true;
  name.input.autocomplete = 'name';
  const phone = field(text('phone'), localProfile?.phone || '', () => {}, 'tel', text('yourPhone'));
  configurePhoneInput(phone.input);
  phone.input.required = true;
  const address = element('label', 'field', text('address'));
  const addressInput = document.createElement('textarea');
  addressInput.value = localProfile?.address || '';
  addressInput.placeholder = text('addressPlaceholder');
  addressInput.autocomplete = 'street-address';
  address.append(addressInput);

  const status = element('p', 'dialog-status');
  status.setAttribute('role', 'alert');
  if (localDatabaseUnavailable) status.textContent = text('localDataUnavailable');
  const actions = element('div', 'dialog-actions');
  if (isOnboarding) {
    actions.append(button(text('skipSignUp'), 'button button-outline', () => {
      completeProfileOnboarding();
      profileOnboardingOpen = false;
      profileDialog.close();
    }));
  }
  if (localProfile) {
    actions.append(button(text('deleteProfile'), 'button button-outline', async () => {
      if (!window.confirm(text('confirmDeleteProfile'))) return;
      try {
        await deleteLocalProfileAndOrders();
        localProfile = null;
        localDatabaseUnavailable = false;
        renderProfileButton();
        await openProfileDialog();
      } catch (error) {
        console.error('Local profile could not be deleted:', error);
        status.textContent = text('localDataUnavailable');
      }
    }));
  }
  const save = element('button', 'button button-primary', text('saveProfile'));
  save.type = 'submit';
  actions.append(save);
  form.append(name.label, phone.label, address, status, actions);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const phoneDigits = phone.input.value.replace(/\D/g, '');
    if (!name.input.value.trim()) {
      status.textContent = text('profileNameRequired');
      return;
    }
    if (phoneDigits.length !== 10) {
      status.textContent = text('profilePhoneInvalid');
      return;
    }
    save.disabled = true;
    try {
      const savedProfile = {
        name: name.input.value.trim(),
        phone: phone.input.value.replace(/\D/g, ''),
        address: addressInput.value.trim()
      };
      await writeLocalProfile(savedProfile);
      localProfile = savedProfile;
      localDatabaseUnavailable = false;
      renderProfileButton();
      $('#profile-dialog-title').textContent = text('editLocalProfile');
      status.textContent = text('profileSaved');
      if (isOnboarding) {
        completeProfileOnboarding();
        profileOnboardingOpen = false;
        profileDialog.close();
      }
    } catch (error) {
      console.error('Local profile could not be saved:', error);
      status.textContent = text('localDataUnavailable');
    } finally {
      save.disabled = false;
    }
  });
  profileDialogContent.append(form);
  if (!profileDialog.open) {
    lockDialogBackground();
    profileDialog.showModal();
  }
  name.input.focus();
}

function updateCategoryRailHint() {
  const rail = $('#categories');
  const wrapper = rail.parentElement;
  const lastCategory = rail.lastElementChild;
  if (!lastCategory) {
    wrapper.classList.remove('has-overflow', 'is-at-end');
    return;
  }

  const hasOverflow = rail.scrollWidth > rail.clientWidth + 1;
  const rtl = getComputedStyle(rail).direction === 'rtl';
  const railBounds = rail.getBoundingClientRect();
  const lastBounds = lastCategory.getBoundingClientRect();
  const atEnd = rtl
    ? lastBounds.left >= railBounds.left - 1
    : lastBounds.right <= railBounds.right + 1;
  wrapper.classList.toggle('has-overflow', hasOverflow);
  wrapper.classList.toggle('is-at-end', hasOverflow && atEnd);
}

function renderCategories() {
  const root = $('#categories');
  root.replaceChildren();
  const choices = [
    { id: 'all', name: text('all'), emoji: '🍽️' },
    ...menuData.categories.filter(category => category.visible !== false)
  ];

  for (const category of choices) {
    const choice = button('', 'category-button', () => {
      selectedCategory = category.id;
      renderCategories();
      renderMenu();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    choice.setAttribute('aria-current', String(selectedCategory === category.id));
    const icon = element('span', 'category-emoji', category.emoji || category.name.slice(0, 1));
    icon.setAttribute('aria-hidden', 'true');
    choice.append(icon, element('span', '', category.name));
    root.append(choice);
  }
  requestAnimationFrame(updateCategoryRailHint);
}

function renderSeasonalOffer(offer) {
  if (!offer || offer.enabled !== true) return null;
  const revealAt = Date.parse(offer.revealAt);
  if (!Number.isFinite(revealAt)) {
    console.error('Seasonal offer has an invalid revealAt date in menu.json.');
    return null;
  }

  const banner = element('article', 'seasonal-offer');
  banner.dataset.revealAt = String(revealAt);
  const content = element('div', 'seasonal-offer-content');
  const label = element('p', 'seasonal-offer-label', '🎄 Christmas Special');
  const title = element('h2', 'seasonal-offer-title', offer.title || 'Special Offer');
  const message = element('p', 'seasonal-offer-message', offer.message || '');
  const countdown = element('div', 'seasonal-offer-countdown');
  countdown.setAttribute('role', 'timer');
  countdown.setAttribute('aria-label', 'Time until the offer is revealed');
  const orderButton = button('Order Now', 'button button-primary seasonal-offer-order', () => {
    const offerItem = offer.itemId ? getItemById(offer.itemId) : null;
    if (offerItem && isItemAvailable(offerItem)) {
      const inCart = [...cart.values()].some(entry => entry.itemId === offerItem.id);
      if (!inCart) adjustItemQuantity(offerItem, null, 1);
      openCartDialog();
      return;
    }
    const comboHeading = menuRoot.querySelector('#combo-offers');
    if (!comboHeading) {
      console.error('Combo Offers section is unavailable.');
      return;
    }
    comboHeading.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  orderButton.hidden = true;

  for (const [unit, labelText] of [['days', 'Days'], ['hours', 'Hours'], ['minutes', 'Minutes'], ['seconds', 'Seconds']]) {
    const part = element('span', 'seasonal-offer-countdown-part');
    const value = element('strong', 'seasonal-offer-countdown-value', '00');
    value.dataset.unit = unit;
    part.append(value, element('small', '', labelText));
    countdown.append(part);
  }

  content.append(label, title, message, countdown, orderButton);
  const imageHolder = element('div', 'seasonal-offer-image');
  const imagePlaceholder = element('div', 'seasonal-offer-image-placeholder');
  imagePlaceholder.append(
    element('span', 'seasonal-offer-image-icon', '❄'),
    element('span', 'seasonal-offer-image-message', 'Your Christmas offer photo will appear here')
  );
  imagePlaceholder.querySelector('.seasonal-offer-image-icon').setAttribute('aria-hidden', 'true');
  const teaser = document.createElement('img');
  teaser.className = 'seasonal-offer-teaser';
  teaser.alt = '';
  teaser.setAttribute('aria-hidden', 'true');
  teaser.addEventListener('load', () => banner.classList.add('has-teaser'), { once: true });
  teaser.addEventListener('error', () => {
    console.error('Seasonal offer background image could not be loaded:', offer.backgroundImage);
    imagePlaceholder.querySelector('.seasonal-offer-image-message').textContent = 'Christmas banner image unavailable';
  }, { once: true });
  if (typeof offer.backgroundImage === 'string' && offer.backgroundImage.trim()) {
    teaser.src = imageSource(offer.backgroundImage.trim());
  }
  const image = document.createElement('img');
  image.className = 'seasonal-offer-reveal-image';
  image.alt = offer.imageAlt || offer.title || 'Seasonal offer';
  image.addEventListener('load', () => banner.classList.add('has-image'), { once: true });
  image.addEventListener('error', () => {
    console.error('Seasonal offer image could not be loaded:', offer.image);
    imagePlaceholder.querySelector('.seasonal-offer-image-message').textContent = 'Offer photo coming soon';
  }, { once: true });
  if (typeof offer.image === 'string' && offer.image.trim()) {
    image.dataset.src = imageSource(offer.image.trim());
  }
  imageHolder.append(teaser, imagePlaceholder, image);
  image.addEventListener('click', () => orderButton.click());
  banner.append(content, imageHolder);
  return banner;
}

function updateSeasonalOfferCountdown() {
  const banner = menuRoot.querySelector('.seasonal-offer');
  if (!banner) {
    if (seasonalOfferCountdownInterval) {
      window.clearInterval(seasonalOfferCountdownInterval);
      seasonalOfferCountdownInterval = null;
    }
    return;
  }

  const remaining = Number(banner.dataset.revealAt) - Date.now();
  if (remaining <= 0) {
    if (!banner.dataset.revealed) {
      banner.dataset.revealed = 'true';
      banner.classList.add('is-revealed');
      banner.querySelector('.seasonal-offer-countdown').textContent = 'The offer is here!';
      banner.querySelector('.seasonal-offer-order').hidden = false;
      banner.querySelector('.seasonal-offer-image-message').textContent = 'Offer photo coming soon';
      const image = banner.querySelector('.seasonal-offer-reveal-image');
      if (image.dataset.src) image.src = image.dataset.src;
      // Countdown ended while the page was open: redraw so the combo appears.
      if (seasonalOfferCountdownInterval) {
        window.clearInterval(seasonalOfferCountdownInterval);
        seasonalOfferCountdownInterval = null;
        renderMenu();
        return;
      }
    }
    if (seasonalOfferCountdownInterval) {
      window.clearInterval(seasonalOfferCountdownInterval);
      seasonalOfferCountdownInterval = null;
    }
    return;
  }

  const seconds = Math.floor(remaining / 1000);
  const values = {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60
  };
  for (const value of banner.querySelectorAll('.seasonal-offer-countdown-value')) {
    value.textContent = String(values[value.dataset.unit]).padStart(2, '0');
  }
}

// Items with availableFrom / availableUntil in menu.json show only between those times.
function isItemAvailable(item) {
  const now = Date.now();
  if (item.availableFrom && now < Date.parse(item.availableFrom)) return false;
  if (item.availableUntil && now >= Date.parse(item.availableUntil)) return false;
  return true;
}

function renderMenu() {
  menuRoot.replaceChildren();
  $('#shop-title').textContent = menuData.title;
  $('#shop-tagline').textContent = menuData.tagline || text('tagline');
  document.title = `${menuData.title} — Menu`;

  const tagline = menuData.tagline || text('tagline');
  if (tagline) menuRoot.append(element('p', 'tagline', tagline));
  const query = normalizeSearchText(searchTerm);
  const queryTokens = query.split(/\s+/).filter(Boolean);
  let matches = 0;

  const categoryResults = [];
  for (const category of menuData.categories) {
    if (category.visible === false) continue;
    if (selectedCategory === 'all' && category.id === 'todays-offers') continue;
    if (selectedCategory !== 'all' && selectedCategory !== category.id) continue;

    const items = category.items.map(item => ({
      item,
      score: queryTokens.length ? scoreMenuItem(category, item, queryTokens) : 0
    })).filter(result => {
      if (!isItemAvailable(result.item)) return false;
      if (selectedDietary !== 'all' && result.item.dietary !== selectedDietary) return false;
      return result.score >= 0;
    });
    if (!items.length) continue;
    if (queryTokens.length) items.sort((left, right) => right.score - left.score);
    categoryResults.push({ category, items });
  }

  if (queryTokens.length) {
    categoryResults.sort((left, right) => right.items[0].score - left.items[0].score);
  }

  let eagerImageCount = 0;
  for (const { category, items } of categoryResults) {
    if (category.id === 'combo-offers' && !queryTokens.length) {
      const seasonalOffer = renderSeasonalOffer(menuData.seasonalOffer);
      if (seasonalOffer) menuRoot.append(seasonalOffer);
    }
    const categoryTitle = element('h2', 'category-title', category.name);
    categoryTitle.id = category.id;
    menuRoot.append(categoryTitle);
    const grid = element('div', 'product-grid');
    for (const { item } of items) {
      const selectedOption = item.options?.find(option => option.id === selectedOptions.get(item.id));
      const imagePriority = menuImagePath(item, selectedOption) ? eagerImageCount++ : Number.POSITIVE_INFINITY;
      grid.append(renderProduct(category, item, imagePriority));
    }
    menuRoot.append(grid);
    matches += items.length;
  }

  if (!matches) {
    const emptyState = element('p', 'empty-state', text('noResults'));
    if (queryTokens.length) emptyState.append(element('small', 'empty-state-hint', text('searchHint')));
    menuRoot.append(emptyState);
  }
  updateSeasonalOfferCountdown();
  if (menuRoot.querySelector('.seasonal-offer') && !seasonalOfferCountdownInterval) {
    seasonalOfferCountdownInterval = window.setInterval(updateSeasonalOfferCountdown, 1000);
  }
  renderCart();
}

function renderProduct(category, item, imagePriority) {
  const card = element('article', 'product-card');
  card.dataset.itemId = item.id;
  card.tabIndex = 0;
  card.setAttribute('role', 'group');
  card.setAttribute('aria-label', `${text('viewDetails')}: ${item.name}`);
  card.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('button, input, textarea, select, .custom-dropdown')) return;
    openItemPage(category, item, card);
  });
  card.addEventListener('keydown', event => {
    if (event.target !== card || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    openItemPage(category, item, card);
  });
  const name = item.name;
  const description = item.description || '';
  const selectedOption = item.options?.find(entry => entry.id === selectedOptions.get(item.id));
  const photo = element('div', 'product-photo');
  const fallback = element('span', 'fallback-emoji', category.emoji || '🍽️');
  fallback.setAttribute('aria-hidden', 'true');
  photo.append(fallback);

  const imagePath = menuImagePath(item, selectedOption);
  if (imagePath) {
    const image = document.createElement('img');
    image.alt = selectedOption ? `${name} - ${selectedOption.name}` : name;
    image.loading = imagePriority < 4 ? 'eager' : 'lazy';
    image.fetchPriority = imagePriority < 2 ? 'high' : 'auto';
    image.decoding = 'async';
    image.style.visibility = 'hidden';
    image.classList.add('is-entering');
    const source = imageSource(imagePath);
    photo.dataset.imageSource = source;
    image.addEventListener('load', () => {
      if (photo.dataset.imageSource !== source) return;
      image.style.visibility = 'visible';
      fallback.hidden = true;
      requestAnimationFrame(() => image.classList.remove('is-entering'));
    });
    image.addEventListener('error', () => {
      if (photo.dataset.imageSource !== source) return;
      image.hidden = true;
      fallback.hidden = false;
    });
    image.src = source;
    photo.append(image);
  }

  if (item.size) photo.append(element('span', 'size-label', item.size));
  card.append(photo);
  const productName = element('div', 'product-name');
  productName.append(element('span', 'product-name-text', name));
  if (item.dietary === 'veg' || item.dietary === 'non-veg') {
    const markerClass = item.dietary === 'veg' ? 'dietary-marker--veg' : 'dietary-marker--non-veg';
    const marker = element('span', `dietary-marker ${markerClass}`);
    marker.setAttribute('role', 'img');
    marker.setAttribute('aria-label', item.dietary === 'veg' ? text('veg') : text('nonVeg'));
    productName.append(marker);
  }
  card.append(productName);
  if (description) card.append(element('div', 'product-description', description));
  if (item.options?.length) {
    card.append(renderOptionPicker(item));
    card.append(element('div', 'variation-price', selectedOption ? `₹${selectedOption.price}` : ''));
    card.append(renderQuantity(item, selectedOption || null));
  } else {
    if (item.price !== '' && item.price != null) {
      card.append(element('div', 'product-price', `₹${item.price}`));
      card.append(renderQuantity(item, null));
    } else {
      card.append(element('span', 'new-label', 'New'));
    }
  }
  return card;
}

function openItemPage(category, item, sourceCard) {
  if (!itemPage.hidden) return;
  itemPageScrollY = window.scrollY;
  itemPageSourceCard = sourceCard;
  const options = item.options || [];
  const savedOption = options.find(option => option.id === selectedOptions.get(item.id));
  let selectedOption = savedOption || options[0] || null;
  if (selectedOption) {
    selectedOptions.set(item.id, selectedOption.id);
    if (!savedOption) updateVariationProduct(item);
  }

  itemPageContent.replaceChildren();
  const hero = element('section', 'item-dialog-hero');
  const photo = element('div', 'item-dialog-photo');
  const fallback = element('span', 'item-dialog-fallback', category.emoji || '🍽️');
  fallback.setAttribute('aria-hidden', 'true');
  photo.append(fallback);

  const setPhoto = option => {
    itemPageContent.classList.remove('has-video');
    hero.style.removeProperty('--item-video-aspect-ratio');
    photo.querySelectorAll('video').forEach(video => {
      video.pause();
      video.removeAttribute('src');
      video.load();
    });
    photo.replaceChildren(fallback);
    fallback.hidden = false;
    const imagePath = menuImagePath(item, option);
    let image = null;
    if (imagePath) {
      image = document.createElement('img');
      image.alt = option ? `${item.name} - ${option.name}` : item.name;
      image.decoding = 'async';
      image.addEventListener('load', () => {
        if (!photo.contains(image)) return;
        fallback.hidden = true;
      }, { once: true });
      image.addEventListener('error', () => {
        if (!photo.contains(image)) return;
        image.remove();
      }, { once: true });
      image.src = imageSource(imagePath);
      photo.append(image);
    }

    const videoPath = menuVideoPath(item, option);
    if (!videoPath) return;
    hero.style.setProperty('--item-video-aspect-ratio', '16 / 9');
    itemPageContent.classList.add('has-video');
    const video = document.createElement('video');
    const videoLabel = option ? `${item.name} - ${option.name}` : item.name;
    const playbackIndicator = element('span', 'item-video-playback-indicator');
    playbackIndicator.setAttribute('aria-hidden', 'true');
    const createPlaybackIcon = (className, shape) => {
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('class', className);
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('focusable', 'false');
      icon.append(shape);
      return icon;
    };
    const playShape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    playShape.setAttribute('d', 'M8 5v14l11-7z');
    const pauseShape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pauseShape.setAttribute('d', 'M7 5h4v14H7zM15 5h4v14h-4z');
    playbackIndicator.append(
      createPlaybackIcon('item-video-play-icon', playShape),
      createPlaybackIcon('item-video-pause-icon', pauseShape)
    );
    playbackIndicator.addEventListener('animationend', () => playbackIndicator.classList.remove('is-visible'));
    video.setAttribute('role', 'button');
    video.tabIndex = 0;
    video.setAttribute('aria-pressed', 'true');
    video.setAttribute('aria-label', `${text('pauseVideo')}: ${videoLabel}`);
    video.autoplay = true;
    video.controls = false;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.hidden = true;
    if (imagePath) video.poster = imageSource(imagePath);
    video.addEventListener('loadedmetadata', () => {
      if (!photo.contains(video) || !video.videoWidth || !video.videoHeight) return;
      hero.style.setProperty('--item-video-aspect-ratio', `${video.videoWidth} / ${video.videoHeight}`);
      itemPageContent.classList.add('has-video');
    }, { once: true });
    const updateVideoControlLabel = () => {
      const isPlaying = !video.paused && !video.ended;
      video.setAttribute('aria-pressed', String(isPlaying));
      video.setAttribute('aria-label', `${text(isPlaying ? 'pauseVideo' : 'playVideo')}: ${videoLabel}`);
    };
    const showPlaybackIndicator = state => {
      playbackIndicator.dataset.state = state;
      playbackIndicator.classList.remove('is-visible');
      void playbackIndicator.offsetWidth;
      playbackIndicator.classList.add('is-visible');
    };
    const toggleVideoPlayback = () => {
      if (video.paused || video.ended) {
        showPlaybackIndicator('play');
        video.play()?.catch(error => {
          if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
            console.error('Unable to play item video.', error);
          }
        });
      } else {
        video.pause();
        showPlaybackIndicator('pause');
      }
    };
    video.addEventListener('click', event => {
      event.preventDefault();
      toggleVideoPlayback();
    });
    video.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      toggleVideoPlayback();
    });
    video.addEventListener('contextmenu', event => event.preventDefault());
    video.addEventListener('play', updateVideoControlLabel);
    video.addEventListener('pause', updateVideoControlLabel);
    video.addEventListener('ended', updateVideoControlLabel);
    video.addEventListener('loadeddata', () => {
      if (!photo.contains(video)) return;
      video.hidden = false;
      if (image) image.hidden = true;
      fallback.hidden = true;
      video.play()?.catch(error => {
        if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
          console.error('Unable to play item video.', error);
        }
      });
      updateVideoControlLabel();
    }, { once: true });
    video.addEventListener('error', () => {
      if (!photo.contains(video)) return;
      video.remove();
      itemPageContent.classList.remove('has-video');
      hero.style.removeProperty('--item-video-aspect-ratio');
    }, { once: true });
    video.src = imageSource(videoPath);
    photo.append(video, playbackIndicator);
  };
  setPhoto(selectedOption);

  const header = element('header', 'item-dialog-header');
  const close = button('', 'item-dialog-back', requestItemPageClose);
  close.setAttribute('aria-label', text('closeItemDetails'));
  const backIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  backIcon.setAttribute('viewBox', '0 0 24 24');
  backIcon.setAttribute('width', '24');
  backIcon.setAttribute('height', '24');
  backIcon.setAttribute('aria-hidden', 'true');
  const backPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  backPath.setAttribute('d', 'M15 18 9 12 15 6');
  backPath.setAttribute('fill', 'none');
  backPath.setAttribute('stroke', 'currentColor');
  backPath.setAttribute('stroke-width', '2.5');
  backPath.setAttribute('stroke-linecap', 'round');
  backPath.setAttribute('stroke-linejoin', 'round');
  backIcon.append(backPath);
  close.append(backIcon);
  header.append(close);
  const variants = element('div', 'item-dialog-variants');
  if (options.length) {
    variants.setAttribute('role', 'group');
    variants.setAttribute('aria-label', text('chooseOption'));
    for (const option of options) {
      const variant = button(`${option.name} · ₹${option.price}`, 'item-variant-button', () => {
        selectedOption = option;
        selectedOptions.set(item.id, option.id);
        variants.querySelectorAll('.item-variant-button').forEach(node => {
          node.setAttribute('aria-pressed', String(node === variant));
        });
        updatePrice();
        updateAddState();
        setPhoto(option);
        updateVariationProduct(item);
      });
      variant.setAttribute('aria-label', `${option.name} · ₹${option.price}`);
      variant.title = option.name;
      variant.setAttribute('aria-pressed', String(option.id === selectedOption?.id));
      variants.append(variant);
    }
  }
  hero.append(photo);

  const body = element('div', 'item-dialog-body');
  const meta = element('div', 'item-dialog-meta');
  meta.append(element('span', 'item-dialog-category', `${category.emoji || '🍽️'} ${category.name}`));
  if (item.dietary === 'veg' || item.dietary === 'non-veg') {
    const dietary = element('span', 'item-dialog-dietary');
    const markerClass = item.dietary === 'veg' ? 'dietary-marker--veg' : 'dietary-marker--non-veg';
    const marker = element('span', `dietary-marker ${markerClass}`);
    marker.setAttribute('aria-hidden', 'true');
    dietary.append(marker, document.createTextNode(item.dietary === 'veg' ? text('veg') : text('nonVeg')));
    meta.append(dietary);
  }
  const title = element('h2', 'item-dialog-title', item.name);
  title.id = 'item-dialog-title';
  const variantSummary = element('p', 'item-dialog-variant-summary');
  const price = element('span', 'item-dialog-cta-price');
  const updatePrice = () => {
    const value = selectedOption?.price ?? item.price;
    const hasPrice = value !== '' && value != null && Number.isFinite(Number(value));
    price.textContent = hasPrice ? `₹${value}` : text('priceUnavailable');
    variantSummary.textContent = selectedOption
      ? `${selectedOption.name}${item.size ? ` · ${item.size}` : ''}`
      : item.size || '';
    variantSummary.hidden = !variantSummary.textContent;
  };

  const details = element('section', 'item-dialog-details');
  details.append(element('h3', 'item-dialog-section-title', text('details').toLocaleUpperCase()));
  details.append(element('p', 'item-dialog-description', item.description || category.name));

  const noteLabel = element('label', 'item-dialog-note-label', text('noteForChef'));
  const noteInput = document.createElement('textarea');
  noteInput.className = 'item-dialog-note';
  noteInput.maxLength = 300;
  noteInput.placeholder = text('notePlaceholder');
  noteLabel.append(noteInput);

  const quantityControl = element('div', 'item-dialog-quantity');
  quantityControl.setAttribute('role', 'group');
  quantityControl.setAttribute('aria-label', text('quantity'));
  const quantityValue = element('span', 'item-dialog-quantity-value', '1');
  quantityValue.setAttribute('aria-live', 'polite');
  const decrease = button('−', 'item-dialog-quantity-button', () => changeQuantity(-1));
  decrease.setAttribute('aria-label', text('decreaseItemQuantity'));
  const increase = button('+', 'item-dialog-quantity-button', () => changeQuantity(1));
  increase.setAttribute('aria-label', text('increaseItemQuantity'));
  quantityControl.append(decrease, quantityValue, increase);
  decrease.disabled = true;
  increase.disabled = true;

  const actions = element('div', 'item-dialog-actions');
  let hasValidPrice = false;
  const add = button('', 'item-dialog-add', () => {
    if (add.disabled) return;
    const key = currentCartKey();
    const current = cart.get(key);
    cart.set(key, {
      itemId: item.id,
      optionId: selectedOption?.id || '',
      quantity: (current?.quantity || 0) + 1,
      note: noteInput.value.trim()
    });
    refreshCartUI([item]);
    updateOrderControl();
  });
  add.append(element('span', 'item-dialog-add-label', text('addToOrder')), price);
  add.setAttribute('aria-hidden', 'false');
  actions.append(add, quantityControl);

  function currentCartKey() {
    return cartKey(item.id, selectedOption?.id || '', noteInput.value.trim());
  }

  function updateOrderControl() {
    const currentQuantity = cart.get(currentCartKey())?.quantity || 0;
    const isAdded = currentQuantity > 0;
    quantityValue.textContent = String(currentQuantity || 1);
    actions.classList.toggle('is-added', isAdded);
    quantityControl.setAttribute('aria-hidden', String(!isAdded));
    decrease.disabled = !isAdded;
    increase.disabled = !isAdded;
    add.setAttribute('aria-hidden', String(isAdded));
    add.tabIndex = isAdded ? -1 : 0;
    add.disabled = !hasValidPrice || isAdded;
  }

  function changeQuantity(change) {
    const key = currentCartKey();
    const current = cart.get(key);
    if (!current) return;
    const nextQuantity = current.quantity + change;
    if (nextQuantity < 1) cart.delete(key);
    else cart.set(key, { ...current, quantity: nextQuantity });
    refreshCartUI([item]);
    updateOrderControl();
  }

  noteInput.addEventListener('input', updateOrderControl);

  function updateAddState() {
    const value = selectedOption?.price ?? item.price;
    hasValidPrice = value !== '' && value != null && Number.isFinite(Number(value));
    updateOrderControl();
  }

  updatePrice();
  updateAddState();
  body.append(meta, title, variantSummary);
  if (options.length) body.append(variants);
  body.append(details, noteLabel);
  itemPageContent.append(header, hero, body, actions);
  itemPageHistoryEntry = ++itemPageHistorySequence;
  const currentHistoryState = history.state;
  history.pushState({
    ...(currentHistoryState && typeof currentHistoryState === 'object' && !Array.isArray(currentHistoryState)
      ? currentHistoryState
      : {}),
    lassiShopItemPage: itemPageHistoryEntry
  }, '', location.href);
  document.body.classList.add('item-page-open');
  itemPage.hidden = false;
  itemPage.scrollTop = 0;
  close.focus({ preventScroll: true });
}

function renderOptionPicker(item) {
  return renderCustomDropdown({
    id: `variation-${item.id}`,
    className: 'variation-picker',
    label: item.name,
    placeholder: text('chooseShort'),
    selectedId: selectedOptions.get(item.id),
    options: item.options.map(option => ({
      id: option.id,
      label: option.name,
      detail: `₹${option.price}`,
      display: `${option.name} · ₹${option.price}`,
      image: menuImagePath(item, option)
    })),
    onSelect: optionId => {
      selectedOptions.set(item.id, optionId);
      updateVariationProduct(item);
    }
  });
}

function updateVariationProduct(item) {
  const card = [...menuRoot.querySelectorAll('.product-card')]
    .find(productCard => productCard.dataset.itemId === item.id);
  if (!card) return;

  const selectedOption = item.options.find(option => option.id === selectedOptions.get(item.id));
  card.querySelector('.variation-picker').replaceWith(renderOptionPicker(item));
  card.querySelector('.variation-price').textContent = selectedOption ? `₹${selectedOption.price}` : '';
  updateProductCartControl(item, card);
  updateProductPhoto(card.querySelector('.product-photo'), item, selectedOption);
}

function updateProductCartControl(item, card) {
  const productCard = card || [...menuRoot.querySelectorAll('.product-card')]
    .find(candidate => candidate.dataset.itemId === item.id);
  const control = productCard?.querySelector('.quantity-control, .add-button');
  if (!control) return;
  const selectedOption = item.options?.find(option => option.id === selectedOptions.get(item.id));
  control.replaceWith(renderQuantity(item, selectedOption || null));
}

function refreshCartUI(items) {
  renderCart();
  for (const item of items) {
    if (item) updateProductCartControl(item);
  }
}

function clearCart() {
  const affectedItems = [...new Set(
    [...cart.values()]
      .map(({ itemId }) => currentMenuItem(itemId, true))
      .filter(Boolean)
  )];
  cart.clear();
  refreshCartUI(affectedItems);
}

function updateProductPhoto(photo, item, selectedOption) {
  const imagePath = selectedOption?.image || item.image || '';
  const fallback = photo.querySelector('.fallback-emoji');
  if (!imagePath) {
    delete photo.dataset.imageSource;
    photo.querySelectorAll('img').forEach(image => image.remove());
    fallback.hidden = false;
    return;
  }

  const source = imageSource(imagePath);
  photo.dataset.imageSource = source;
  const alt = selectedOption
    ? `${item.name} - ${selectedOption.name}`
    : item.name;
  const existingImage = [...photo.querySelectorAll('img')].find(image => image.src === source);
  if (existingImage) {
    photo.querySelectorAll('img').forEach(image => {
      if (image !== existingImage) image.remove();
    });
    existingImage.alt = alt;
    existingImage.hidden = false;
    existingImage.style.visibility = 'visible';
    existingImage.classList.remove('is-entering', 'is-leaving');
    fallback.hidden = true;
    return;
  }

  const image = document.createElement('img');
  image.alt = alt;
  image.loading = 'eager';
  image.fetchPriority = 'high';
  image.decoding = 'async';
  image.classList.add('is-entering');
  image.addEventListener('load', () => {
    if (photo.dataset.imageSource !== source || selectedOptions.get(item.id) !== selectedOption?.id) return;
    const previousImages = [...photo.querySelectorAll('img')];
    image.style.visibility = 'visible';
    const sizeLabel = photo.querySelector('.size-label');
    if (sizeLabel) photo.insertBefore(image, sizeLabel);
    else photo.append(image);
    fallback.hidden = true;
    requestAnimationFrame(() => {
      image.classList.remove('is-entering');
      for (const previousImage of previousImages) {
        previousImage.classList.add('is-leaving');
        const removePreviousImage = () => previousImage.remove();
        previousImage.addEventListener('transitionend', event => {
          if (event.propertyName === 'opacity') removePreviousImage();
        }, { once: true });
        window.setTimeout(removePreviousImage, 240);
      }
    });
  });
  image.addEventListener('error', () => {
    if (photo.dataset.imageSource !== source || selectedOptions.get(item.id) !== selectedOption?.id) return;
    photo.querySelectorAll('img').forEach(existing => existing.remove());
    fallback.hidden = false;
  });
  image.src = source;
}

function renderCustomDropdown({ id, className, label, placeholder, selectedId, options, onSelect }) {
  const selectedIndex = options.findIndex(option => option.id === selectedId);
  const selectedOption = options[selectedIndex];
  const picker = element('div', `custom-dropdown ${className}`);
  const listbox = element('div', 'custom-dropdown-options');
  listbox.id = `${id}-options`;
  listbox.hidden = true;
  listbox.setAttribute('role', 'listbox');
  listbox.setAttribute('aria-label', label);

  const optionNodes = options.map((option, index) => {
    const optionNode = element('div', 'custom-dropdown-option');
    optionNode.id = `${listbox.id}-${index}`;
    optionNode.setAttribute('role', 'option');
    optionNode.setAttribute('aria-selected', String(option.id === selectedId));
    const optionName = element('span', 'custom-dropdown-option-name', option.label);
    if (option.indicator) {
      const optionLabel = element('span', 'custom-dropdown-option-label');
      const indicator = element('span', `dietary-marker ${option.indicator}`);
      indicator.setAttribute('aria-hidden', 'true');
      optionLabel.append(optionName, indicator);
      optionNode.append(optionLabel);
    } else {
      optionNode.append(optionName);
    }
    const details = element('span', 'custom-dropdown-option-details');
    if (option.detail) details.append(element('span', 'custom-dropdown-option-detail', option.detail));
    const check = element('span', 'custom-dropdown-option-check', '✓');
    check.setAttribute('aria-hidden', 'true');
    details.append(check);
    optionNode.append(details);
    optionNode.addEventListener('click', () => {
      closeCustomDropdown(picker);
      onSelect(option.id);
      document.getElementById(`${id}-trigger`)?.focus();
    });
    listbox.append(optionNode);
    return optionNode;
  });

  let activeIndex = selectedIndex >= 0 ? selectedIndex : 0;
  const trigger = button('', 'custom-dropdown-trigger', () => {
    if (picker.classList.contains('is-open')) closeCustomDropdown(picker);
    else openPicker();
  });
  trigger.id = `${id}-trigger`;
  trigger.setAttribute('role', 'combobox');
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', listbox.id);
  trigger.setAttribute('aria-label', `${label}: ${selectedOption?.display || placeholder}`);
  const value = element('span', 'custom-dropdown-value', selectedOption?.display || placeholder);
  const chevron = element('span', 'custom-dropdown-chevron');
  chevron.setAttribute('aria-hidden', 'true');
  const chevronIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  chevronIcon.setAttribute('viewBox', '0 0 16 16');
  chevronIcon.setAttribute('width', '16');
  chevronIcon.setAttribute('height', '16');
  const chevronPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  chevronPath.setAttribute('d', 'M4 6 8 10 12 6');
  chevronPath.setAttribute('fill', 'none');
  chevronPath.setAttribute('stroke', 'currentColor');
  chevronPath.setAttribute('stroke-width', '1.8');
  chevronPath.setAttribute('stroke-linecap', 'round');
  chevronPath.setAttribute('stroke-linejoin', 'round');
  chevronIcon.append(chevronPath);
  chevron.append(chevronIcon);
  trigger.append(value, chevron);

  function setActiveOption(index) {
    activeIndex = (index + optionNodes.length) % optionNodes.length;
    for (const [optionIndex, optionNode] of optionNodes.entries()) {
      optionNode.classList.toggle('is-active', optionIndex === activeIndex);
    }
    trigger.setAttribute('aria-activedescendant', optionNodes[activeIndex].id);
    optionNodes[activeIndex].scrollIntoView({ block: 'nearest' });
  }

  function openPicker(index = selectedIndex >= 0 ? selectedIndex : 0) {
    for (const openPickerNode of document.querySelectorAll('.custom-dropdown.is-open')) {
      if (openPickerNode !== picker) closeCustomDropdown(openPickerNode);
    }
    for (const option of options) preloadMenuImage(option.image);
    picker.classList.add('is-open');
    picker.closest('.product-card')?.classList.add('has-open-dropdown');
    listbox.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    setActiveOption(index);
  }

  trigger.addEventListener('keydown', event => {
    if (event.key === 'Tab' && picker.classList.contains('is-open')) {
      closeCustomDropdown(picker);
      return;
    }
    if (event.key === 'Escape' && picker.classList.contains('is-open')) {
      event.preventDefault();
      closeCustomDropdown(picker);
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(event.key)) return;
    event.preventDefault();

    if (event.key === 'Enter' || event.key === ' ') {
      if (picker.classList.contains('is-open')) {
        closeCustomDropdown(picker);
        onSelect(options[activeIndex].id);
        document.getElementById(`${id}-trigger`)?.focus();
      } else {
        openPicker();
      }
      return;
    }

    if (!picker.classList.contains('is-open')) {
      openPicker(event.key === 'ArrowUp' || event.key === 'End' ? options.length - 1 : 0);
    } else if (event.key === 'Home') {
      setActiveOption(0);
    } else if (event.key === 'End') {
      setActiveOption(options.length - 1);
    } else {
      setActiveOption(activeIndex + (event.key === 'ArrowDown' ? 1 : -1));
    }
  });
  picker.append(trigger, listbox);
  return picker;
}

function closeCustomDropdown(picker) {
  picker.classList.remove('is-open');
  picker.closest('.product-card')?.classList.remove('has-open-dropdown');
  picker.querySelector('.custom-dropdown-options').hidden = true;
  const trigger = picker.querySelector('.custom-dropdown-trigger');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.removeAttribute('aria-activedescendant');
}

function renderDietaryFilter() {
  const root = $('#dietary-filter');
  root.replaceChildren(renderCustomDropdown({
    id: 'dietary-filter',
    className: 'dietary-picker',
    label: text('dietaryFilter'),
    placeholder: text('allItems'),
    selectedId: selectedDietary,
    options: [
      { id: 'all', label: text('allItems'), display: text('allItems') },
      { id: 'veg', label: text('veg'), display: text('veg'), indicator: 'dietary-marker--veg' },
      { id: 'non-veg', label: text('nonVeg'), display: text('nonVeg'), indicator: 'dietary-marker--non-veg' }
    ],
    onSelect: dietary => {
      selectedDietary = dietary;
      renderDietaryFilter();
      renderMenu();
    }
  }));
}

function cartKey(itemId, optionId, note = '') {
  return JSON.stringify([itemId, optionId || '', note.trim()]);
}

function renderQuantity(item, option) {
  const optionId = option?.id || '';
  const matchingEntries = [...cart].filter(([, entry]) =>
    entry.itemId === item.id && entry.optionId === optionId
  );
  const quantity = matchingEntries.reduce((total, [, entry]) => total + entry.quantity, 0);
  if (!quantity) {
    const add = button(text('add'), 'add-button', () => {
      if (item.options?.length && !option) return;
      adjustItemQuantity(item, option, 1);
    });
    add.disabled = Boolean(item.options?.length && !option);
    return add;
  }

  const control = element('div', 'quantity-control');
  control.append(
    button('−', 'quantity-button', () => adjustItemQuantity(item, option, -1)),
    element('span', 'quantity-value', String(quantity)),
    button('+', 'quantity-button', () => adjustItemQuantity(item, option, 1))
  );
  return control;
}

function adjustItemQuantity(item, option, amount) {
  const optionId = option?.id || '';
  const matchingEntries = [...cart].filter(([, entry]) =>
    entry.itemId === item.id && entry.optionId === optionId
  );
  if (amount > 0) {
    const key = cartKey(item.id, optionId);
    const current = cart.get(key);
    cart.set(key, {
      itemId: item.id,
      optionId,
      quantity: (current?.quantity || 0) + amount,
      note: ''
    });
    refreshCartUI([item]);
  } else if (matchingEntries.length) {
    changeQuantity(matchingEntries[matchingEntries.length - 1][0], amount);
  }
}

function changeQuantity(key, amount) {
  const entry = cart.get(key);
  if (!entry) return;
  const item = getItemById(entry.itemId);
  const next = entry.quantity + amount;
  if (next > 0) cart.set(key, { ...entry, quantity: next });
  else cart.delete(key);
  refreshCartUI(item ? [item] : []);
}

function getItemById(id) {
  for (const category of menuData.categories) {
    const item = category.items.find(entry => entry.id === id);
    if (item) return item;
  }
  return null;
}

function getCartTotals() {
  let count = 0;
  let total = 0;
  for (const entry of cart.values()) {
    const item = getItemById(entry.itemId);
    if (!item) continue;
    const option = item.options?.find(candidate => candidate.id === entry.optionId);
    count += entry.quantity;
    total += entry.quantity * (Number(option?.price ?? item.price) || 0);
  }
  return { count, total };
}

function renderCart() {
  const bar = $('#cart-bar');
  const rail = $('#categories');
  const railWasAtBottom = rail.scrollTop + rail.clientHeight >= rail.scrollHeight - 2;
  const summary = $('#cart-summary');
  summary.replaceChildren();
  const { count, total } = getCartTotals();
  const hasItems = count > 0;
  bar.classList.toggle('is-visible', hasItems);
  document.body.classList.toggle('has-cart', hasItems);
  if (hasItems && railWasAtBottom) {
    requestAnimationFrame(() => { rail.scrollTop = rail.scrollHeight; });
  }
  if (!hasItems) return;
  summary.append(element('strong', '', `${count} ${count === 1 ? text('item') : text('items')} · ₹${total}`));
  summary.append(element('small', '', text('ready')));
}

function openCartDialog(focusTarget = null, statusMessage = '') {
  showDialog(dialog, dialogContent, text('yourCart'), text('cartHelp'), 'dialog-title');
  dialog.classList.add('cart-dialog');
  const rows = element('div', 'cart-items');
  const { count, total } = getCartTotals();

  for (const [key, entry] of cart) {
    const item = getItemById(entry.itemId);
    if (!item) continue;
    const option = item.options?.find(candidate => candidate.id === entry.optionId);
    const price = Number(option?.price ?? item.price) || 0;
    const row = element('section', 'cart-line');
    row.dataset.cartKey = key;
    const details = element('div', 'cart-line-details');
    const heading = element('div', 'cart-line-heading');
    heading.append(
      element('strong', 'cart-line-name', item.name),
      element('strong', 'cart-line-total', `₹${price * entry.quantity}`)
    );
    details.append(heading);
    if (option) details.append(element('span', 'cart-line-option', option.name));
    if (entry.note) details.append(element('span', 'cart-line-note', `${text('noteForChef')}: ${entry.note}`));
    details.append(element('span', 'cart-line-price', `₹${price} ${text('each')}`));

    const controls = element('div', 'cart-line-controls');
    const quantity = element('div', 'quantity-control');
    const decrease = button('−', 'quantity-button', () => updateCartLine(key, -1));
    decrease.setAttribute('aria-label', `${text('decreaseItemQuantity')} ${item.name}`);
    decrease.dataset.cartAction = 'decrease';
    const increase = button('+', 'quantity-button', () => updateCartLine(key, 1));
    increase.setAttribute('aria-label', `${text('increaseItemQuantity')} ${item.name}`);
    increase.dataset.cartAction = 'increase';
    quantity.append(
      decrease,
      element('span', 'quantity-value', String(entry.quantity)),
      increase
    );
    const remove = button(text('remove'), 'button button-outline cart-remove', () => removeCartLine(key));
    remove.setAttribute('aria-label', `${text('remove')} ${item.name}`);
    controls.append(quantity, remove);
    row.append(details, controls);
    rows.append(row);
  }

  if (!count) rows.append(element('p', 'empty-state', text('cartEmpty')));
  const subtotal = element('div', 'cart-subtotal');
  subtotal.append(element('span', '', `${text('subtotal')} · ${count} ${count === 1 ? text('item') : text('items')}`));
  subtotal.append(element('strong', '', `₹${total}`));
  dialogContent.append(rows, subtotal);
  if (statusMessage) {
    const status = element('p', 'dialog-status', statusMessage);
    status.setAttribute('role', 'status');
    dialogContent.append(status);
  }
  const actions = element('div', 'dialog-actions');
  if (count) {
    actions.append(button(text('clearCart'), 'button button-outline cart-dialog-clear', () => {
      if (!window.confirm(text('confirmClearCart'))) return;
      clearCart();
      openCartDialog();
      dialogContent.querySelector('.cart-dialog-continue')?.focus({ preventScroll: true });
    }));
  }
  actions.append(button(text('continueShopping'), 'button button-outline cart-dialog-continue', () => dialog.close()));
  const checkout = button(text('placeOrder'), 'button button-primary', () => {
    dialog.close();
    openOrderDialog();
  });
  checkout.classList.add('cart-dialog-checkout');
  checkout.disabled = !count;
  actions.append(checkout);
  dialogContent.append(actions);
  if (!dialog.open) {
    lockDialogBackground();
    dialog.showModal();
  }
  if (focusTarget) {
    const row = [...rows.querySelectorAll('.cart-line')].find(candidate => candidate.dataset.cartKey === focusTarget.key);
    const target = row?.querySelector(`[data-cart-action="${focusTarget.action}"]`)
      || rows.querySelector('.cart-line [data-cart-action="increase"]')
      || dialogContent.querySelector('.cart-dialog-continue');
    target?.focus({ preventScroll: true });
  }
}

function updateCartLine(key, amount) {
  changeQuantity(key, amount);
  openCartDialog({ key, action: amount > 0 ? 'increase' : 'decrease' });
}

function removeCartLine(key) {
  const entry = cart.get(key);
  if (!entry) return;
  const item = getItemById(entry.itemId);
  cart.delete(key);
  refreshCartUI(item ? [item] : []);
  openCartDialog({ key, action: 'remove' });
}

function orderMessage(details) {
  const lines = [];
  for (const entry of cart.values()) {
    const item = getItemById(entry.itemId);
    if (!item) continue;
    const option = item.options?.find(candidate => candidate.id === entry.optionId);
    const optionText = option ? ` (${option.name})` : '';
    const price = option?.price ?? item.price;
    lines.push(`${entry.quantity} × ${item.name}${optionText} · ₹${price}${entry.note ? `\n   ${text('chefNoteLabel')}: ${entry.note}` : ''}`);
  }
  const orderDetails = [
    `${text('orderType')}: ${text(details.orderType)}`,
    `${text('customerName')}: ${details.name || '-'}`,
    `${text('phoneLabel')}: ${details.phone}`
  ];
  if (details.orderType === 'delivery') orderDetails.push(`${text('addressLabel')}: ${details.address}`);
  return `Hello ${menuData.title}! ${text('orderIntro')}\n\n${lines.join('\n')}\n\n${orderDetails.join('\n')}`;
}

function openOrderDialog() {
  showDialog(dialog, dialogContent, text('orderTitle'), text('orderHelp'), 'dialog-title');
  dialog.classList.add('checkout-dialog');
  const form = document.createElement('form');
  form.className = 'order-form';
  form.id = 'order-details-form';
  const { count, total } = getCartTotals();
  const summary = element('div', 'checkout-summary');
  summary.setAttribute('role', 'group');
  summary.setAttribute('aria-label', text('orderSummary'));
  summary.append(
    element('span', '', `${count} ${count === 1 ? text('item') : text('items')}`),
    element('strong', '', `${text('subtotal')} · ₹${total}`)
  );
  const details = {
    name: localProfile?.name || '',
    phone: localProfile?.phone || '',
    address: localProfile?.address || '',
    orderType: 'delivery'
  };
  const name = field(text('nameOptional'), details.name, value => { details.name = value; }, 'text', text('yourName'));
  const phone = field(text('phone'), details.phone, value => { details.phone = value; }, 'tel', text('yourPhone'));
  configurePhoneInput(phone.input, digits => { details.phone = digits; });
  phone.input.required = true;
  const address = element('label', 'field', text('address'));
  const addressInput = document.createElement('textarea');
  addressInput.value = details.address;
  address.classList.add('order-address');
  addressInput.placeholder = text('addressPlaceholder');
  addressInput.autocomplete = 'street-address';
  addressInput.addEventListener('input', () => { details.address = addressInput.value; });
  address.append(addressInput);
  const orderTypeControl = element('div', 'order-type-control');
  orderTypeControl.append(element('span', 'order-type-label', text('orderType')));
  const orderTypeButtons = element('div', 'order-type-toggle');
  orderTypeButtons.setAttribute('role', 'group');
  orderTypeButtons.setAttribute('aria-label', text('orderType'));
  const deliveryNote = element('p', 'delivery-charge-note', text('deliveryChargeNote'));
  const updateOrderType = orderType => {
    details.orderType = orderType;
    const isTakeaway = orderType === 'takeaway';
    deliveryButton.setAttribute('aria-pressed', String(!isTakeaway));
    takeawayButton.setAttribute('aria-pressed', String(isTakeaway));
    name.input.required = isTakeaway;
    name.label.firstChild.textContent = isTakeaway ? text('name') : text('nameOptional');
    address.hidden = isTakeaway;
    addressInput.required = !isTakeaway;
    deliveryNote.hidden = isTakeaway;
  };
  const deliveryButton = button(text('delivery'), 'order-type-button', () => updateOrderType('delivery'));
  const takeawayButton = button(text('takeaway'), 'order-type-button', () => updateOrderType('takeaway'));
  orderTypeButtons.append(deliveryButton, takeawayButton);
  orderTypeControl.append(orderTypeButtons);
  updateOrderType('delivery');
  const status = element('p', 'dialog-status');
  status.setAttribute('role', 'alert');
  const actions = element('div', 'dialog-actions order-dialog-actions');
  actions.append(button(text('cancel'), 'button button-outline', () => dialog.close()));
  const submit = element('button', 'button button-primary', text('continueWhatsApp'));
  submit.type = 'submit';
  submit.setAttribute('form', form.id);
  actions.append(submit);
  form.append(summary, orderTypeControl, deliveryNote, name.label, phone.label, address, status);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const phoneDigits = phone.input.value.replace(/\D/g, '');
    details.phone = phoneDigits;
    if (phoneDigits.length !== 10 || (details.orderType === 'delivery' && !details.address.trim())) {
      status.textContent = details.orderType === 'delivery' ? text('invalidDeliveryDetails') : text('invalidPhone');
      return;
    }
    const shopNumber = String(menuData.whatsapp || '').replace(/\D/g, '');
    if (shopNumber.length < 10) {
      status.textContent = text('missingShopPhone');
      return;
    }
    const lines = Array.from(cart.values(), ({ itemId, optionId, quantity, note }) => {
      const item = currentMenuItem(itemId, true);
      const option = item?.options?.find(candidate => candidate.id === optionId);
      return {
        itemId,
        optionId,
        quantity,
        note,
        itemName: item?.name || itemId,
        optionName: option?.name || '',
        itemImage: item?.image || '',
        optionImage: option?.image || ''
      };
    });
    const orderUrl = `https://wa.me/${shopNumber}?text=${encodeURIComponent(orderMessage(details))}`;
    submit.disabled = true;
    writeRecentOrder(lines).catch(error => {
      console.error('Order could not be saved for Reorder:', error);
    });
    clearCart();
    dialog.close();
    window.location.assign(orderUrl);
  });
  dialogContent.append(form, actions);
  if (!dialog.open) {
    lockDialogBackground();
    dialog.showModal();
  }
}

async function start() {
  try {
    const menuResponse = await fetch('./menu.json', { cache: 'no-store' });
    if (!menuResponse.ok) throw new Error(`Could not load menu.json (${menuResponse.status}).`);
    menuData = await menuResponse.json();
  } catch (error) {
    menuRoot.textContent = `The menu could not be loaded. ${error.message}`;
    console.error('Menu loading failed:', error);
    return;
  }

  const searchInput = $('#search');
  const clearSearch = $('#clear-search');
  const categoryRail = $('#categories');
  await loadLocalProfile();
  categoryRail.addEventListener('scroll', () => requestAnimationFrame(updateCategoryRailHint), { passive: true });
  window.addEventListener('resize', updateCategoryRailHint);
  searchInput.addEventListener('input', () => {
    searchTerm = searchInput.value;
    clearSearch.hidden = !searchTerm.trim();
    window.clearTimeout(searchDebounce);
    searchDebounce = window.setTimeout(renderMenu, 100);
  });
  clearSearch.addEventListener('click', () => {
    window.clearTimeout(searchDebounce);
    searchInput.value = '';
    searchTerm = '';
    clearSearch.hidden = true;
    renderMenu();
    searchInput.focus();
  });
  $('#view-cart').addEventListener('click', () => openCartDialog());
  $('#open-order').addEventListener('click', openOrderDialog);
  $('#reorder-button').addEventListener('click', openReorderDialog);
  $('#profile-button').addEventListener('click', () => openProfileDialog());
  $('#theme-button').addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
  document.addEventListener('click', event => {
    const clickedPicker = event.target instanceof Element
      ? event.target.closest('.custom-dropdown')
      : null;
    for (const picker of document.querySelectorAll('.custom-dropdown.is-open')) {
      if (picker !== clickedPicker) closeCustomDropdown(picker);
    }
  });
  renderProfileButton();
  updateThemeButton();
  renderDietaryFilter();
  renderCategories();
  renderMenu();
  const showFirstVisitSignUp = !isProfileOnboardingComplete() && !localProfile;
  if (localProfile && !isProfileOnboardingComplete()) completeProfileOnboarding();
  if (showFirstVisitSignUp) await openProfileDialog({ isOnboarding: true });

  let menuRefreshInProgress = false;
  const refreshMenu = async () => {
    if (!navigator.onLine || menuRefreshInProgress) return;
    menuRefreshInProgress = true;
    try {
      const response = await fetch('./menu.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`Could not refresh menu.json (${response.status}).`);
      const latestMenu = await response.json();
      if (JSON.stringify(latestMenu) === JSON.stringify(menuData)) return;
      menuData = latestMenu;
      renderCategories();
      renderMenu();
    } catch (error) {
      console.error('Menu refresh failed:', error);
    } finally {
      menuRefreshInProgress = false;
    }
  };

  if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
    let firstControllerChange = !navigator.serviceWorker.controller;
    let updateCheckInProgress = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (firstControllerChange) {
        firstControllerChange = false;
        return;
      }
      window.location.reload();
    });
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then(registration => {
        const checkForUpdates = () => {
          if (!navigator.onLine || document.visibilityState !== 'visible' || updateCheckInProgress) return;
          updateCheckInProgress = true;
          registration.update()
            .catch(error => console.error('Menu service worker update check failed:', error))
            .finally(() => { updateCheckInProgress = false; });
        };
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState !== 'visible') return;
          refreshMenu();
          checkForUpdates();
        });
        window.addEventListener('pageshow', event => {
          if (event.persisted) {
            refreshMenu();
            checkForUpdates();
          }
        });
        window.addEventListener('online', () => {
          refreshMenu();
          checkForUpdates();
        });
        checkForUpdates();
        window.setInterval(checkForUpdates, 5 * 60 * 1000);
      })
      .catch(error => console.error('Menu service worker registration failed:', error));
  }
}

initializeInstallPrompt();
start();
