const $ = selector => document.querySelector(selector);
const dialog = $('#dialog');
const dialogContent = $('#dialog-content');
const menuRoot = $('#menu');
const cart = new Map();
const selectedOptions = new Map();
const labels = {
  en: {
    all: 'All', search: 'Search the menu', selectLanguage: 'Language', categories: 'Menu categories',
    dietaryFilter: 'Dietary filter', allItems: 'All items', veg: 'Veg', nonVeg: 'Non-Veg',
    tagline: 'Fresh, fast & tasty',
    noResults: 'No menu items match the selected filters.', add: 'Add',
    chooseOption: 'Choose an option', chooseShort: 'Choose', item: 'item', items: 'items',
    ready: 'Ready to order on WhatsApp', placeOrder: 'Place order',
    viewCart: 'View cart', yourCart: 'Your cart', cartEmpty: 'Your cart is empty.',
    cartHelp: 'Review items and quantities before placing your order.',
    subtotal: 'Subtotal', remove: 'Remove', continueShopping: 'Continue shopping',
    orderTitle: 'Your details', orderHelp: 'Your order will open in WhatsApp so you can send it to the shop.',
    nameOptional: 'Name (optional)', yourName: 'Your name', phone: 'Phone number',
    yourPhone: 'Your phone number', address: 'Delivery address',
    addressPlaceholder: 'House number, street, area', cancel: 'Cancel',
    continueWhatsApp: 'Continue to WhatsApp', invalidDetails: 'Enter a valid phone number and delivery address.',
    missingShopPhone: 'The shop WhatsApp number is missing or invalid in menu.json.',
    orderIntro: 'I’d like to order:', customerName: 'Name', phoneLabel: 'Phone', addressLabel: 'Address'
  },
  kn: {
    all: 'ಎಲ್ಲಾ', search: 'ಮೆನು ಹುಡುಕಿ', selectLanguage: 'ಭಾಷೆ', categories: 'ಮೆನು ವಿಭಾಗಗಳು',
    dietaryFilter: 'ಆಹಾರ ಫಿಲ್ಟರ್', allItems: 'ಎಲ್ಲಾ ಐಟಂಗಳು', veg: 'ಸಸ್ಯಾಹಾರಿ', nonVeg: 'ಮಾಂಸಾಹಾರಿ',
    tagline: 'ತಾಜಾ, ತ್ವರಿತ ಮತ್ತು ರುಚಿಕರ',
    noResults: 'ಆಯ್ಕೆ ಮಾಡಿದ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಹೊಂದುವ ತಿನಿಸುಗಳು ಸಿಗಲಿಲ್ಲ.', add: 'ಸೇರಿಸಿ',
    chooseOption: 'ಆಯ್ಕೆಯನ್ನು ಆರಿಸಿ', chooseShort: 'ಆಯ್ಕೆ', item: 'ಐಟಂ', items: 'ಐಟಂಗಳು',
    ready: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ಮಾಡಲು ಸಿದ್ಧ', placeOrder: 'ಆರ್ಡರ್ ಮಾಡಿ',
    viewCart: 'ಕಾರ್ಟ್ ನೋಡಿ', yourCart: 'ನಿಮ್ಮ ಕಾರ್ಟ್', cartEmpty: 'ನಿಮ್ಮ ಕಾರ್ಟ್ ಖಾಲಿಯಿದೆ.',
    cartHelp: 'ಆರ್ಡರ್ ಮಾಡುವ ಮೊದಲು ಐಟಂಗಳು ಮತ್ತು ಪ್ರಮಾಣವನ್ನು ಪರಿಶೀಲಿಸಿ.',
    subtotal: 'ಉಪಮೊತ್ತ', remove: 'ತೆಗೆದುಹಾಕಿ', continueShopping: 'ಮೆನುಗೆ ಹಿಂತಿರುಗಿ',
    orderTitle: 'ನಿಮ್ಮ ವಿವರಗಳು', orderHelp: 'ಆರ್ಡರ್ ಕಳುಹಿಸಲು ವಾಟ್ಸಾಪ್ ತೆರೆಯುತ್ತದೆ.',
    nameOptional: 'ಹೆಸರು (ಐಚ್ಛಿಕ)', yourName: 'ನಿಮ್ಮ ಹೆಸರು', phone: 'ಫೋನ್ ಸಂಖ್ಯೆ',
    yourPhone: 'ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆ', address: 'ವಿತರಣೆಯ ವಿಳಾಸ',
    addressPlaceholder: 'ಮನೆ ಸಂಖ್ಯೆ, ರಸ್ತೆ, ಪ್ರದೇಶ', cancel: 'ರದ್ದುಮಾಡಿ',
    continueWhatsApp: 'ವಾಟ್ಸಾಪ್‌ಗೆ ಮುಂದುವರಿಯಿರಿ', invalidDetails: 'ಸರಿಯಾದ ಫೋನ್ ಸಂಖ್ಯೆ ಮತ್ತು ವಿತರಣೆಯ ವಿಳಾಸ ನಮೂದಿಸಿ.',
    missingShopPhone: 'menu.json ನಲ್ಲಿ ಅಂಗಡಿಯ ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆ ಇಲ್ಲ ಅಥವಾ ತಪ್ಪಾಗಿದೆ.',
    orderIntro: 'ನನಗೆ ಈ ಆರ್ಡರ್ ಬೇಕು:', customerName: 'ಹೆಸರು', phoneLabel: 'ಫೋನ್', addressLabel: 'ವಿಳಾಸ'
  },
  ur: {
    all: 'سب', search: 'مینو تلاش کریں', selectLanguage: 'زبان', categories: 'مینو کی اقسام',
    dietaryFilter: 'غذائی فلٹر', allItems: 'تمام آئٹمز', veg: 'ویج', nonVeg: 'نان ویج',
    tagline: 'تازہ، جلدی اور مزیدار',
    noResults: 'منتخب فلٹرز کے مطابق کوئی آئٹم نہیں ملا۔', add: 'شامل کریں',
    chooseOption: 'آپشن چنیں', chooseShort: 'آپشن', item: 'آئٹم', items: 'آئٹمز',
    ready: 'واٹس ایپ پر آرڈر بھیجنے کو تیار', placeOrder: 'آرڈر بھیجیں',
    viewCart: 'کارٹ دیکھیں', yourCart: 'آپ کا کارٹ', cartEmpty: 'آپ کا کارٹ خالی ہے۔',
    cartHelp: 'آرڈر دینے سے پہلے آئٹمز اور تعداد دیکھ لیں۔',
    subtotal: 'کل رقم', remove: 'ہٹائیں', continueShopping: 'مینو پر واپس جائیں',
    orderTitle: 'آپ کی تفصیل', orderHelp: 'آرڈر دکان کو بھیجنے کے لیے واٹس ایپ کھلے گا۔',
    nameOptional: 'نام (ضروری نہیں)', yourName: 'اپنا نام', phone: 'فون نمبر',
    yourPhone: 'اپنا فون نمبر', address: 'ڈیلیوری کا پتہ',
    addressPlaceholder: 'مکان نمبر، گلی، علاقہ', cancel: 'منسوخ',
    continueWhatsApp: 'واٹس ایپ پر آگے بڑھیں', invalidDetails: 'صحیح فون نمبر اور ڈیلیوری کا پتہ درج کریں۔',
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

function t(key) {
  return labels[currentLanguage][key] || labels.en[key];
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
  const dietarySelect = $('#dietary-filter');
  dietarySelect.setAttribute('aria-label', t('dietaryFilter'));
  dietarySelect.options[0].textContent = t('allItems');
  dietarySelect.options[1].textContent = t('veg');
  dietarySelect.options[2].textContent = t('nonVeg');
  $('#language-picker').replaceChildren(renderLanguagePicker());
  $('#categories').setAttribute('aria-label', t('categories'));
  $('#brand-home').setAttribute('aria-label', menuData.title);
  $('#view-cart').textContent = t('viewCart');
  $('#open-order').textContent = t('placeOrder');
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
}

function renderMenu() {
  menuRoot.replaceChildren();
  $('#shop-title').textContent = menuData.title;
  $('#shop-tagline').textContent = currentLanguage === 'en' ? (menuData.tagline || t('tagline')) : t('tagline');
  document.title = `${menuData.title} — Menu`;

  const tagline = currentLanguage === 'en' ? (menuData.tagline || t('tagline')) : t('tagline');
  if (tagline) menuRoot.append(element('p', 'tagline', tagline));
  const query = searchTerm.trim().toLocaleLowerCase();
  let matches = 0;

  const appendCategory = category => {
    const items = category.items.filter(item => {
      if (selectedDietary !== 'all' && item.dietary !== selectedDietary) return false;
      const localized = localizedItem(item);
      const searchable = `${item.name} ${item.description || ''} ${localized.name} ${localized.description}`.toLocaleLowerCase();
      return !query || searchable.includes(query);
    });
    if (!items.length) return;

    menuRoot.append(element('h2', 'category-title', localizedCategory(category)));
    const grid = element('div', 'product-grid');
    for (const item of items) grid.append(renderProduct(category, item));
    menuRoot.append(grid);
    matches += items.length;
  };

  for (const category of menuData.categories) {
    if (category.visible === false) continue;
    if (selectedCategory === 'all' && category.id === 'todays-offers') continue;
    if (selectedCategory !== 'all' && selectedCategory !== category.id) continue;
    appendCategory(category);
  }

  if (!matches) menuRoot.append(element('p', 'empty-state', t('noResults')));
  renderCart();
}

function renderProduct(category, item) {
  const card = element('article', 'product-card');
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
  card.append(element('div', 'product-name', localized.name));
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
      renderMenu();
    }
  });
}

function renderLanguagePicker() {
  const options = [
    { id: 'en', label: 'English', display: 'English' },
    { id: 'kn', label: 'ಕನ್ನಡ', display: 'ಕನ್ನಡ' },
    { id: 'ur', label: 'اردو (دکنی)', display: 'اردو (دکنی)' }
  ];
  return renderCustomDropdown({
    id: 'language',
    className: 'language-picker',
    label: t('selectLanguage'),
    placeholder: t('selectLanguage'),
    selectedId: currentLanguage,
    options,
    onSelect: setLanguage
  });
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
    optionNode.append(element('span', 'custom-dropdown-option-name', option.label));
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
  return `${greeting} ${menuData.title}! ${t('orderIntro')}\n\n${lines.join('\n')}\n\n${t('customerName')}: ${details.name || '-'}\n${t('phoneLabel')}: ${details.phone}\n${t('addressLabel')}: ${details.address}`;
}

function openOrderDialog() {
  showDialog(t('orderTitle'), t('orderHelp'));
  const form = document.createElement('form');
  form.className = 'order-form';
  const details = { name: '', phone: '', address: '' };
  const name = field(t('nameOptional'), '', value => { details.name = value; }, 'text', t('yourName'));
  const phone = field(t('phone'), '', value => { details.phone = value; }, 'tel', t('yourPhone'));
  phone.input.required = true;
  phone.input.inputMode = 'tel';
  const address = element('label', 'field', t('address'));
  const addressInput = document.createElement('textarea');
  addressInput.required = true;
  addressInput.placeholder = t('addressPlaceholder');
  addressInput.addEventListener('input', () => { details.address = addressInput.value; });
  address.append(addressInput);
  const status = element('p', 'dialog-status');
  status.setAttribute('role', 'alert');
  const actions = element('div', 'dialog-actions');
  actions.append(button(t('cancel'), 'button button-outline', () => dialog.close()));
  const submit = element('button', 'button button-primary', t('continueWhatsApp'));
  submit.type = 'submit';
  actions.append(submit);
  form.append(name.label, phone.label, address, status, actions);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const phoneDigits = details.phone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || !details.address.trim()) {
      status.textContent = t('invalidDetails');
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

  $('#search').addEventListener('input', event => {
    searchTerm = event.target.value;
    renderMenu();
  });
  $('#dietary-filter').addEventListener('change', event => {
    selectedDietary = event.target.value;
    renderMenu();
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
    navigator.serviceWorker.register('./sw.js')
      .catch(error => console.error('Menu service worker registration failed:', error));
  }
}

start();
