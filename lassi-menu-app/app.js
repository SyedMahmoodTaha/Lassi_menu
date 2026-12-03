const $ = selector => document.querySelector(selector);
const dialog = $('#dialog');
const dialogContent = $('#dialog-content');
const menuRoot = $('#menu');
const cart = new Map();
const selectedOptions = new Map();
const labels = {
  en: {
    all: 'All', search: 'Search the menu', clearSearch: 'Clear search', selectLanguage: 'Language', categories: 'Menu categories',
    dietaryFilter: 'Dietary filter', allItems: 'All items', veg: 'Veg', nonVeg: 'Non-Veg',
    tagline: 'Fresh, fast & tasty',
    noResults: 'No menu items match the selected filters.', searchHint: 'Try a shorter search or check the spelling.', add: 'Add',
    chooseOption: 'Choose an option', chooseShort: 'Choose', item: 'item', items: 'items',
    ready: 'Ready to order on WhatsApp', placeOrder: 'Place order',
    viewCart: 'View cart', yourCart: 'Your cart', cartEmpty: 'Your cart is empty.',
    cartHelp: 'Review items and quantities before placing your order.',
    subtotal: 'Subtotal', remove: 'Remove', continueShopping: 'Continue shopping',
    orderTitle: 'Your details', orderHelp: 'Your order will open in WhatsApp so you can send it to the shop.',
    orderType: 'Order type', delivery: 'Delivery', takeaway: 'Takeaway',
    name: 'Name', nameOptional: 'Name (optional)', yourName: 'Your name', phone: 'Phone number',
    yourPhone: 'Your phone number', address: 'Delivery address',
    addressPlaceholder: 'House number, street, area', cancel: 'Cancel',
    continueWhatsApp: 'Continue to WhatsApp', invalidPhone: 'Enter a valid phone number.',
    invalidDeliveryDetails: 'Enter a valid phone number and delivery address.',
    missingShopPhone: 'The shop WhatsApp number is missing or invalid in menu.json.',
    orderIntro: 'I’d like to order:', customerName: 'Name', phoneLabel: 'Phone', addressLabel: 'Address'
  },
  kn: {
    all: 'ಎಲ್ಲಾ', search: 'ಮೆನು ಹುಡುಕಿ', clearSearch: 'ಹುಡುಕಾಟ ತೆರವುಗೊಳಿಸಿ', selectLanguage: 'ಭಾಷೆ', categories: 'ಮೆನು ವಿಭಾಗಗಳು',
    dietaryFilter: 'ಆಹಾರ ಫಿಲ್ಟರ್', allItems: 'ಎಲ್ಲಾ ಐಟಂಗಳು', veg: 'ಸಸ್ಯಾಹಾರಿ', nonVeg: 'ಮಾಂಸಾಹಾರಿ',
    tagline: 'ತಾಜಾ, ತ್ವರಿತ ಮತ್ತು ರುಚಿಕರ',
    noResults: 'ಆಯ್ಕೆ ಮಾಡಿದ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಹೊಂದುವ ತಿನಿಸುಗಳು ಸಿಗಲಿಲ್ಲ.',
    searchHint: 'ಕಡಿಮೆ ಅಕ್ಷರಗಳನ್ನು ಬಳಸಿ ಅಥವಾ ಕಾಗುಣಿತ ಪರಿಶೀಲಿಸಿ.', add: 'ಸೇರಿಸಿ',
    chooseOption: 'ಆಯ್ಕೆಯನ್ನು ಆರಿಸಿ', chooseShort: 'ಆಯ್ಕೆ', item: 'ಐಟಂ', items: 'ಐಟಂಗಳು',
    ready: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ಮಾಡಲು ಸಿದ್ಧ', placeOrder: 'ಆರ್ಡರ್ ಮಾಡಿ',
    viewCart: 'ಕಾರ್ಟ್ ನೋಡಿ', yourCart: 'ನಿಮ್ಮ ಕಾರ್ಟ್', cartEmpty: 'ನಿಮ್ಮ ಕಾರ್ಟ್ ಖಾಲಿಯಿದೆ.',
    cartHelp: 'ಆರ್ಡರ್ ಮಾಡುವ ಮೊದಲು ಐಟಂಗಳು ಮತ್ತು ಪ್ರಮಾಣವನ್ನು ಪರಿಶೀಲಿಸಿ.',
    subtotal: 'ಉಪಮೊತ್ತ', remove: 'ತೆಗೆದುಹಾಕಿ', continueShopping: 'ಮೆನುಗೆ ಹಿಂತಿರುಗಿ',
    orderTitle: 'ನಿಮ್ಮ ವಿವರಗಳು', orderHelp: 'ಆರ್ಡರ್ ಕಳುಹಿಸಲು ವಾಟ್ಸಾಪ್ ತೆರೆಯುತ್ತದೆ.',
    orderType: 'ಆರ್ಡರ್ ವಿಧ', delivery: 'ಡೆಲಿವರಿ', takeaway: 'ಟೇಕ್‌ಅವೇ',
    name: 'ಹೆಸರು', nameOptional: 'ಹೆಸರು (ಐಚ್ಛಿಕ)', yourName: 'ನಿಮ್ಮ ಹೆಸರು', phone: 'ಫೋನ್ ಸಂಖ್ಯೆ',
    yourPhone: 'ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆ', address: 'ವಿತರಣೆಯ ವಿಳಾಸ',
    addressPlaceholder: 'ಮನೆ ಸಂಖ್ಯೆ, ರಸ್ತೆ, ಪ್ರದೇಶ', cancel: 'ರದ್ದುಮಾಡಿ',
    continueWhatsApp: 'ವಾಟ್ಸಾಪ್‌ಗೆ ಮುಂದುವರಿಯಿರಿ', invalidPhone: 'ಸರಿಯಾದ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
    invalidDeliveryDetails: 'ಸರಿಯಾದ ಫೋನ್ ಸಂಖ್ಯೆ ಮತ್ತು ವಿತರಣೆಯ ವಿಳಾಸ ನಮೂದಿಸಿ.',
    missingShopPhone: 'menu.json ನಲ್ಲಿ ಅಂಗಡಿಯ ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆ ಇಲ್ಲ ಅಥವಾ ತಪ್ಪಾಗಿದೆ.',
    orderIntro: 'ನನಗೆ ಈ ಆರ್ಡರ್ ಬೇಕು:', customerName: 'ಹೆಸರು', phoneLabel: 'ಫೋನ್', addressLabel: 'ವಿಳಾಸ'
  },
  ur: {
    all: 'سب', search: 'مینو تلاش کریں', clearSearch: 'تلاش صاف کریں', selectLanguage: 'زبان', categories: 'مینو کی اقسام',
    dietaryFilter: 'غذائی فلٹر', allItems: 'تمام آئٹمز', veg: 'ویج', nonVeg: 'نان ویج',
    tagline: 'تازہ، جلدی اور مزیدار',
    noResults: 'منتخب فلٹرز کے مطابق کوئی آئٹم نہیں ملا۔',
    searchHint: 'کم حروف سے تلاش کریں یا ہجے درست کریں۔', add: 'شامل کریں',
    chooseOption: 'آپشن چنیں', chooseShort: 'آپشن', item: 'آئٹم', items: 'آئٹمز',
    ready: 'واٹس ایپ پر آرڈر بھیجنے کو تیار', placeOrder: 'آرڈر بھیجیں',
    viewCart: 'کارٹ دیکھیں', yourCart: 'آپ کا کارٹ', cartEmpty: 'آپ کا کارٹ خالی ہے۔',
    cartHelp: 'آرڈر دینے سے پہلے آئٹمز اور تعداد دیکھ لیں۔',
    subtotal: 'کل رقم', remove: 'ہٹائیں', continueShopping: 'مینو پر واپس جائیں',
    orderTitle: 'آپ کی تفصیل', orderHelp: 'آرڈر دکان کو بھیجنے کے لیے واٹس ایپ کھلے گا۔',
    orderType: 'آرڈر کی قسم', delivery: 'ڈیلیوری', takeaway: 'ٹیک اوے',
    name: 'نام', nameOptional: 'نام (ضروری نہیں)', yourName: 'اپنا نام', phone: 'فون نمبر',
    yourPhone: 'اپنا فون نمبر', address: 'ڈیلیوری کا پتہ',
    addressPlaceholder: 'مکان نمبر، گلی، علاقہ', cancel: 'منسوخ',
    continueWhatsApp: 'واٹس ایپ پر آگے بڑھیں', invalidPhone: 'درست فون نمبر درج کریں۔',
    invalidDeliveryDetails: 'صحیح فون نمبر اور ڈیلیوری کا پتہ درج کریں۔',
    missingShopPhone: 'menu.json میں دکان کا واٹس ایپ نمبر موجود نہیں یا غلط ہے۔',
    orderIntro: 'مجھے یہ آرڈر دینا ہے:', customerName: 'نام', phoneLabel: 'فون', addressLabel: 'پتہ'
  }
};
let menuData;
let translations = { kn: { categories: {}, items: {} }, ur: { categories: {}, items: {} } };
let currentLanguage = 'en';
let selectedCategory = 'all';
let searchTerm = '';
let selectedDietary = 'all';
let searchDebounce;

function t(key) {
  return labels[currentLanguage][key] || labels.en[key];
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
  const localized = localizedItem(item);
  const categoryName = localizedCategory(category);
  const fullText = [
    category.name, categoryName, item.name, item.description,
    localized.name, localized.description
  ].join(' ');
  const fullScore = scoreSearchText(fullText, queryTokens);
  if (fullScore < 0) return -1;

  const titleScore = scoreSearchText(
    `${category.name} ${categoryName} ${item.name} ${localized.name}`,
    queryTokens
  );
  return fullScore + (titleScore >= 0 ? 120 : 0);
}

function localizedCategory(category) {
  return translations[currentLanguage]?.categories?.[category.name] || category.name;
}

function localizedItem(item) {
  const translation = translations[currentLanguage]?.items?.[item.id];
  return {
    name: translation?.name || item.name,
    description: translation?.description || item.description || ''
  };
}

function localizedOption(option) {
  return translations[currentLanguage]?.items?.[option.id]?.variation || option.name;
}

function setLanguage(language) {
  currentLanguage = labels[language] ? language : 'en';
  document.documentElement.lang = currentLanguage === 'ur' ? 'ur-IN' : currentLanguage;
  document.documentElement.dir = currentLanguage === 'ur' ? 'rtl' : 'ltr';
  $('#search').placeholder = t('search');
  $('#search').setAttribute('aria-label', t('search'));
  $('#clear-search').setAttribute('aria-label', t('clearSearch'));
  $('#dietary-filter').setAttribute('aria-label', t('dietaryFilter'));
  $('#categories').setAttribute('aria-label', t('categories'));
  $('#brand-home').setAttribute('aria-label', menuData.title);
  $('#view-cart').textContent = t('viewCart');
  $('#open-order').textContent = t('placeOrder');
  renderDietaryFilter();
  renderCategories();
  renderMenu();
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

function showDialog(title, helpText) {
  dialogContent.replaceChildren();
  const heading = element('div', 'dialog-heading');
  const titleNode = element('h2', 'dialog-title', title);
  titleNode.id = 'dialog-title';
  heading.append(titleNode, button('×', 'icon-button', () => dialog.close()));
  dialogContent.append(heading);
  if (helpText) dialogContent.append(element('p', 'dialog-help', helpText));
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
    { id: 'all', name: t('all'), emoji: '🍽️' },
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
    choice.append(icon, element('span', '', category.id === 'all' ? category.name : localizedCategory(category)));
    root.append(choice);
  }
  requestAnimationFrame(updateCategoryRailHint);
}

function renderMenu() {
  menuRoot.replaceChildren();
  $('#shop-title').textContent = menuData.title;
  $('#shop-tagline').textContent = currentLanguage === 'en' ? (menuData.tagline || t('tagline')) : t('tagline');
  document.title = `${menuData.title} — Menu`;

  const tagline = currentLanguage === 'en' ? (menuData.tagline || t('tagline')) : t('tagline');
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

  for (const { category, items } of categoryResults) {
    menuRoot.append(element('h2', 'category-title', localizedCategory(category)));
    const grid = element('div', 'product-grid');
    for (const { item } of items) grid.append(renderProduct(category, item));
    menuRoot.append(grid);
    matches += items.length;
  }

  if (!matches) {
    const emptyState = element('p', 'empty-state', t('noResults'));
    if (queryTokens.length) emptyState.append(element('small', 'empty-state-hint', t('searchHint')));
    menuRoot.append(emptyState);
  }
  renderCart();
}

function renderProduct(category, item) {
  const card = element('article', 'product-card');
  card.dataset.itemId = item.id;
  const localized = localizedItem(item);
  const selectedOption = item.options?.find(entry => entry.id === selectedOptions.get(item.id));
  const photo = element('div', 'product-photo');
  const fallback = element('span', 'fallback-emoji', category.emoji || '🍽️');
  fallback.setAttribute('aria-hidden', 'true');
  photo.append(fallback);

  const imagePath = selectedOption?.image || item.image || '';
  if (imagePath) {
    const image = document.createElement('img');
    image.alt = selectedOption ? `${localized.name} - ${localizedOption(selectedOption)}` : localized.name;
    image.loading = 'lazy';
    image.style.visibility = 'hidden';
    image.addEventListener('load', () => {
      image.style.visibility = 'visible';
      fallback.hidden = true;
    });
    image.addEventListener('error', () => {
      image.hidden = true;
      fallback.hidden = false;
    });
    image.src = imagePath.startsWith('blob:') ? imagePath : new URL(imagePath, document.baseURI).href;
    photo.append(image);
  }

  if (item.size) photo.append(element('span', 'size-label', item.size));
  card.append(photo);
  const productName = element('div', 'product-name');
  productName.append(element('span', 'product-name-text', localized.name));
  if (item.dietary === 'veg' || item.dietary === 'non-veg') {
    const markerClass = item.dietary === 'veg' ? 'dietary-marker--veg' : 'dietary-marker--non-veg';
    const marker = element('span', `dietary-marker ${markerClass}`);
    marker.setAttribute('role', 'img');
    marker.setAttribute('aria-label', item.dietary === 'veg' ? t('veg') : t('nonVeg'));
    productName.append(marker);
  }
  card.append(productName);
  if (localized.description) card.append(element('div', 'product-description', localized.description));
  if (item.options?.length) {
    card.append(renderOptionPicker(item));
    card.append(element('div', 'variation-price', selectedOption ? `₹${selectedOption.price}` : ''));
    card.append(renderQuantity(item, selectedOption || null));
  } else {
    if (item.price !== '' && item.price != null) card.append(renderQuantity(item, null));
    card.append(item.price !== '' && item.price != null
      ? element('div', 'product-price', `₹${item.price}`)
      : element('span', 'new-label', 'New'));
  }
  return card;
}

function renderOptionPicker(item) {
  return renderCustomDropdown({
    id: `variation-${item.id}`,
    className: 'variation-picker',
    label: localizedItem(item).name,
    placeholder: t('chooseShort'),
    selectedId: selectedOptions.get(item.id),
    options: item.options.map(option => ({
      id: option.id,
      label: localizedOption(option),
      detail: `₹${option.price}`,
      display: `${localizedOption(option)} · ₹${option.price}`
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
  card.querySelector('.quantity-control, .add-button')
    .replaceWith(renderQuantity(item, selectedOption || null));
  updateProductPhoto(card.querySelector('.product-photo'), item, selectedOption);
}

function updateProductPhoto(photo, item, selectedOption) {
  const imagePath = selectedOption?.image || item.image || '';
  const currentImage = photo.querySelector('img');
  const fallback = photo.querySelector('.fallback-emoji');
  if (!imagePath) {
    currentImage?.remove();
    fallback.hidden = false;
    return;
  }

  const source = imagePath.startsWith('blob:') ? imagePath : new URL(imagePath, document.baseURI).href;
  const alt = selectedOption
    ? `${localizedItem(item).name} - ${localizedOption(selectedOption)}`
    : localizedItem(item).name;
  if (currentImage?.src === source) {
    currentImage.alt = alt;
    return;
  }

  const image = document.createElement('img');
  image.alt = alt;
  image.addEventListener('load', () => {
    if (selectedOptions.get(item.id) !== selectedOption?.id) return;
    photo.querySelector('img')?.remove();
    image.style.visibility = 'visible';
    fallback.hidden = true;
    photo.append(image);
  });
  image.addEventListener('error', () => {
    if (!photo.querySelector('img')) fallback.hidden = false;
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
    picker.classList.add('is-open');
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
    label: t('dietaryFilter'),
    placeholder: t('allItems'),
    selectedId: selectedDietary,
    options: [
      { id: 'all', label: t('allItems'), display: t('allItems') },
      { id: 'veg', label: t('veg'), display: t('veg'), indicator: 'dietary-marker--veg' },
      { id: 'non-veg', label: t('nonVeg'), display: t('nonVeg'), indicator: 'dietary-marker--non-veg' }
    ],
    onSelect: dietary => {
      selectedDietary = dietary;
      renderDietaryFilter();
      renderMenu();
    }
  }));
}

function cartKey(itemId, optionId) {
  return `${itemId}:${optionId || 'base'}`;
}

function renderQuantity(item, option) {
  const key = cartKey(item.id, option?.id);
  const quantity = cart.get(key)?.quantity || 0;
  if (!quantity) {
    const add = button(t('add'), 'add-button', () => {
      if (item.options?.length && !option) return;
      cart.set(key, { itemId: item.id, optionId: option?.id || '', quantity: 1 });
      renderMenu();
    });
    add.disabled = Boolean(item.options?.length && !option);
    return add;
  }

  const control = element('div', 'quantity-control');
  control.append(
    button('−', 'quantity-button', () => changeQuantity(key, -1)),
    element('span', 'quantity-value', String(quantity)),
    button('+', 'quantity-button', () => changeQuantity(key, 1))
  );
  return control;
}

function changeQuantity(key, amount) {
  const entry = cart.get(key);
  if (!entry) return;
  const next = entry.quantity + amount;
  if (next > 0) cart.set(key, { ...entry, quantity: next });
  else cart.delete(key);
  renderMenu();
}

function getItemById(id) {
  for (const category of menuData.categories) {
    const item = category.items.find(entry => entry.id === id);
    if (item) return item;
  }
  return null;
}

function renderCart() {
  const bar = $('#cart-bar');
  const rail = $('#categories');
  const railWasAtBottom = rail.scrollTop + rail.clientHeight >= rail.scrollHeight - 2;
  const summary = $('#cart-summary');
  summary.replaceChildren();
  let count = 0;
  let total = 0;

  for (const entry of cart.values()) {
    const item = getItemById(entry.itemId);
    if (!item) continue;
    const option = item.options?.find(candidate => candidate.id === entry.optionId);
    count += entry.quantity;
    total += entry.quantity * (Number(option?.price ?? item.price) || 0);
  }

  const hasItems = count > 0;
  bar.classList.toggle('is-visible', hasItems);
  document.body.classList.toggle('has-cart', hasItems);
  if (hasItems && railWasAtBottom) {
    requestAnimationFrame(() => { rail.scrollTop = rail.scrollHeight; });
  }
  if (!hasItems) return;
  summary.append(element('strong', '', `${count} ${count === 1 ? t('item') : t('items')} · ₹${total}`));
  summary.append(element('small', '', t('ready')));
}

function openCartDialog() {
  showDialog(t('yourCart'), t('cartHelp'));
  const rows = element('div', 'cart-items');
  let total = 0;
  let count = 0;

  for (const [key, entry] of cart) {
    const item = getItemById(entry.itemId);
    if (!item) continue;
    const option = item.options?.find(candidate => candidate.id === entry.optionId);
    const price = Number(option?.price ?? item.price) || 0;
    const localized = localizedItem(item);
    const row = element('section', 'cart-line');
    const details = element('div', 'cart-line-details');
    details.append(element('strong', 'cart-line-name', localized.name));
    if (option) details.append(element('span', 'cart-line-option', localizedOption(option)));
    details.append(element('span', 'cart-line-price', `₹${price} × ${entry.quantity} = ₹${price * entry.quantity}`));

    const controls = element('div', 'cart-line-controls');
    const quantity = element('div', 'quantity-control');
    quantity.append(
      button('−', 'quantity-button', () => updateCartLine(key, -1)),
      element('span', 'quantity-value', String(entry.quantity)),
      button('+', 'quantity-button', () => updateCartLine(key, 1))
    );
    controls.append(quantity, button(t('remove'), 'button button-outline cart-remove', () => {
      cart.delete(key);
      renderMenu();
      openCartDialog();
    }));
    row.append(details, controls);
    rows.append(row);
    count += entry.quantity;
    total += price * entry.quantity;
  }

  if (!count) rows.append(element('p', 'empty-state', t('cartEmpty')));
  const subtotal = element('div', 'cart-subtotal');
  subtotal.append(element('span', '', `${t('subtotal')} · ${count} ${count === 1 ? t('item') : t('items')}`));
  subtotal.append(element('strong', '', `₹${total}`));
  const actions = element('div', 'dialog-actions');
  actions.append(button(t('continueShopping'), 'button button-outline', () => dialog.close()));
  const checkout = button(t('placeOrder'), 'button button-primary', () => {
    dialog.close();
    openOrderDialog();
  });
  checkout.disabled = !count;
  actions.append(checkout);
  dialogContent.append(rows, subtotal, actions);
  if (!dialog.open) dialog.showModal();
}

function updateCartLine(key, amount) {
  changeQuantity(key, amount);
  openCartDialog();
}

function orderMessage(details) {
  const lines = [];
  for (const entry of cart.values()) {
    const item = getItemById(entry.itemId);
    if (!item) continue;
    const option = item.options?.find(candidate => candidate.id === entry.optionId);
    const localized = localizedItem(item);
    const optionText = option ? ` (${localizedOption(option)})` : '';
    const price = option?.price ?? item.price;
    lines.push(`${entry.quantity} × ${localized.name}${optionText} · ₹${price}`);
  }
  const greeting = currentLanguage === 'ur' ? 'السلام علیکم' : currentLanguage === 'kn' ? 'ನಮಸ್ಕಾರ' : 'Hello';
  const orderDetails = [
    `${t('orderType')}: ${t(details.orderType)}`,
    `${t('customerName')}: ${details.name || '-'}`,
    `${t('phoneLabel')}: ${details.phone}`
  ];
  if (details.orderType === 'delivery') orderDetails.push(`${t('addressLabel')}: ${details.address}`);
  return `${greeting} ${menuData.title}! ${t('orderIntro')}\n\n${lines.join('\n')}\n\n${orderDetails.join('\n')}`;
}

function openOrderDialog() {
  showDialog(t('orderTitle'), t('orderHelp'));
  const form = document.createElement('form');
  form.className = 'order-form';
  const details = { name: '', phone: '', address: '', orderType: 'delivery' };
  const name = field(t('nameOptional'), '', value => { details.name = value; }, 'text', t('yourName'));
  const phone = field(t('phone'), '', value => { details.phone = value; }, 'tel', t('yourPhone'));
  phone.input.required = true;
  phone.input.inputMode = 'tel';
  phone.input.autocomplete = 'tel';
  const address = element('label', 'field', t('address'));
  const addressInput = document.createElement('textarea');
  address.classList.add('order-address');
  addressInput.placeholder = t('addressPlaceholder');
  addressInput.addEventListener('input', () => { details.address = addressInput.value; });
  address.append(addressInput);
  const orderTypeControl = element('div', 'order-type-control');
  orderTypeControl.append(element('span', 'order-type-label', t('orderType')));
  const orderTypeButtons = element('div', 'order-type-toggle');
  orderTypeButtons.setAttribute('role', 'group');
  orderTypeButtons.setAttribute('aria-label', t('orderType'));
  const updateOrderType = orderType => {
    details.orderType = orderType;
    const isTakeaway = orderType === 'takeaway';
    deliveryButton.setAttribute('aria-pressed', String(!isTakeaway));
    takeawayButton.setAttribute('aria-pressed', String(isTakeaway));
    name.input.required = isTakeaway;
    name.label.firstChild.textContent = isTakeaway ? t('name') : t('nameOptional');
    address.hidden = isTakeaway;
    addressInput.required = !isTakeaway;
  };
  const deliveryButton = button(t('delivery'), 'order-type-button', () => updateOrderType('delivery'));
  const takeawayButton = button(t('takeaway'), 'order-type-button', () => updateOrderType('takeaway'));
  orderTypeButtons.append(deliveryButton, takeawayButton);
  orderTypeControl.append(orderTypeButtons);
  updateOrderType('delivery');
  const status = element('p', 'dialog-status');
  status.setAttribute('role', 'alert');
  const actions = element('div', 'dialog-actions');
  actions.append(button(t('cancel'), 'button button-outline', () => dialog.close()));
  const submit = element('button', 'button button-primary', t('continueWhatsApp'));
  submit.type = 'submit';
  actions.append(submit);
  form.append(orderTypeControl, name.label, phone.label, address, status, actions);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const phoneDigits = details.phone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || (details.orderType === 'delivery' && !details.address.trim())) {
      status.textContent = details.orderType === 'delivery' ? t('invalidDeliveryDetails') : t('invalidPhone');
      return;
    }
    const shopNumber = String(menuData.whatsapp || '').replace(/\D/g, '');
    if (shopNumber.length < 10) {
      status.textContent = t('missingShopPhone');
      return;
    }
    window.location.assign(`https://wa.me/${shopNumber}?text=${encodeURIComponent(orderMessage(details))}`);
  });
  dialogContent.append(form);
  dialog.showModal();
  name.input.focus();
}

async function start() {
  try {
    const [menuResponse, kannadaResponse, urduResponse] = await Promise.all([
      fetch('./menu.json'),
      fetch('./locales/kn.json'),
      fetch('./locales/ur.json')
    ]);
    for (const [name, response] of [
      ['menu.json', menuResponse],
      ['Kannada translations', kannadaResponse],
      ['Urdu translations', urduResponse]
    ]) {
      if (!response.ok) throw new Error(`Could not load ${name} (${response.status}).`);
    }
    [menuData, translations.kn, translations.ur] = await Promise.all([
      menuResponse.json(),
      kannadaResponse.json(),
      urduResponse.json()
    ]);
  } catch (error) {
    menuRoot.textContent = `The menu could not be loaded. ${error.message}`;
    console.error('Menu loading failed:', error);
    return;
  }

  const searchInput = $('#search');
  const clearSearch = $('#clear-search');
  const categoryRail = $('#categories');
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
  $('#view-cart').addEventListener('click', openCartDialog);
  $('#open-order').addEventListener('click', openOrderDialog);
  document.addEventListener('click', event => {
    const clickedPicker = event.target instanceof Element
      ? event.target.closest('.custom-dropdown')
      : null;
    for (const picker of document.querySelectorAll('.custom-dropdown.is-open')) {
      if (picker !== clickedPicker) closeCustomDropdown(picker);
    }
  });
  setLanguage('en');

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
    navigator.serviceWorker.register('./sw.js')
      .then(registration => {
        const checkForUpdates = () => {
          if (!navigator.onLine || document.visibilityState !== 'visible' || updateCheckInProgress) return;
          updateCheckInProgress = true;
          registration.update()
            .catch(error => console.error('Menu service worker update check failed:', error))
            .finally(() => { updateCheckInProgress = false; });
        };
        document.addEventListener('visibilitychange', checkForUpdates);
        window.addEventListener('pageshow', event => {
          if (event.persisted) checkForUpdates();
        });
        window.addEventListener('online', checkForUpdates);
      })
      .catch(error => console.error('Menu service worker registration failed:', error));
  }
}

start();
