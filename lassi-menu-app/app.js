const $ = selector => document.querySelector(selector);
const dialog = $('#dialog');
const dialogContent = $('#dialog-content');
const menuRoot = $('#menu');
const cart = new Map();
let menuData;
let selectedCategory = 'all';
let searchTerm = '';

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
  const choices = [{ id: 'all', name: 'All', emoji: '🍽️' }, ...menuData.categories];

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
}

function renderMenu() {
  menuRoot.replaceChildren();
  $('#shop-title').textContent = menuData.title;
  $('#shop-tagline').textContent = menuData.tagline || '';
  document.title = `${menuData.title} — Menu`;

  if (menuData.tagline) menuRoot.append(element('p', 'tagline', menuData.tagline));
  const query = searchTerm.trim().toLocaleLowerCase();
  let matches = 0;

  for (const category of menuData.categories) {
    if (selectedCategory !== 'all' && selectedCategory !== category.id) continue;
    const items = category.items.filter(item => {
      const searchable = `${item.name} ${item.description || ''}`.toLocaleLowerCase();
      return !query || searchable.includes(query);
    });
    if (!items.length) continue;

    menuRoot.append(element('h2', 'category-title', category.name));
    const grid = element('div', 'product-grid');
    for (const item of items) {
      grid.append(renderProduct(category, item));
      matches += 1;
    }
    menuRoot.append(grid);
  }

  if (!matches) menuRoot.append(element('p', 'empty-state', 'No menu items match your search.'));
  renderCart();
}

function renderProduct(category, item) {
  const card = element('article', 'product-card');
  const photo = element('div', 'product-photo');
  const fallback = element('span', 'fallback-emoji', category.emoji || '🍽️');
  fallback.setAttribute('aria-hidden', 'true');
  photo.append(fallback);

  const imagePath = item.image || '';
  if (imagePath) {
    const image = document.createElement('img');
    image.alt = item.name;
    image.loading = 'lazy';
    image.hidden = true;
    image.addEventListener('load', () => {
      image.hidden = false;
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
  if (item.price !== '' && item.price != null) card.append(renderQuantity(item));
  card.append(element('div', 'product-name', item.name));
  if (item.description) card.append(element('div', 'product-description', item.description));
  card.append(item.price !== '' && item.price != null
    ? element('div', 'product-price', `₹${item.price}`)
    : element('span', 'new-label', 'New'));
  return card;
}

function renderQuantity(item) {
  const quantity = cart.get(item.id) || 0;
  if (!quantity) {
    return button('Add', 'add-button', () => {
      cart.set(item.id, 1);
      renderMenu();
    });
  }

  const control = element('div', 'quantity-control');
  control.append(
    button('−', 'quantity-button', () => changeQuantity(item.id, -1)),
    element('span', 'quantity-value', String(quantity)),
    button('+', 'quantity-button', () => changeQuantity(item.id, 1))
  );
  return control;
}

function changeQuantity(id, amount) {
  const next = (cart.get(id) || 0) + amount;
  if (next > 0) cart.set(id, next);
  else cart.delete(id);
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
  const summary = $('#cart-summary');
  summary.replaceChildren();
  let count = 0;
  let total = 0;

  for (const [id, quantity] of cart) {
    const item = getItemById(id);
    if (!item) continue;
    count += quantity;
    total += quantity * (Number(item.price) || 0);
  }

  bar.classList.toggle('is-visible', count > 0);
  if (!count) return;
  summary.append(element('strong', '', `${count} ${count === 1 ? 'item' : 'items'} · ₹${total}`));
  summary.append(element('small', '', 'Ready to order on WhatsApp'));
}

function orderMessage(details) {
  const lines = [];
  for (const [id, quantity] of cart) {
    const item = getItemById(id);
    if (item) lines.push(`${quantity} × ${item.name}`);
  }
  return `Hello ${menuData.title}! I’d like to order:\n\n${lines.join('\n')}\n\nName: ${details.name || '-'}\nPhone: ${details.phone}\nAddress: ${details.address}`;
}

function openOrderDialog() {
  showDialog('Your details', 'Your order will open in WhatsApp so you can send it to the shop.');
  const form = document.createElement('form');
  form.className = 'order-form';
  const details = { name: '', phone: '', address: '' };
  const name = field('Name (optional)', '', value => { details.name = value; }, 'text', 'Your name');
  const phone = field('Phone number', '', value => { details.phone = value; }, 'tel', 'Your phone number');
  phone.input.required = true;
  phone.input.inputMode = 'tel';
  const address = element('label', 'field', 'Delivery address');
  const addressInput = document.createElement('textarea');
  addressInput.required = true;
  addressInput.placeholder = 'House number, street, area';
  addressInput.addEventListener('input', () => { details.address = addressInput.value; });
  address.append(addressInput);
  const status = element('p', 'dialog-status');
  status.setAttribute('role', 'alert');
  const actions = element('div', 'dialog-actions');
  actions.append(button('Cancel', 'button button-outline', () => dialog.close()));
  const submit = element('button', 'button button-primary', 'Continue to WhatsApp');
  submit.type = 'submit';
  actions.append(submit);
  form.append(name.label, phone.label, address, status, actions);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const phoneDigits = details.phone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || !details.address.trim()) {
      status.textContent = 'Enter a valid phone number and delivery address.';
      return;
    }
    const shopNumber = String(menuData.whatsapp || '').replace(/\D/g, '');
    if (shopNumber.length < 10) {
      status.textContent = 'The shop WhatsApp number is missing or invalid in menu.json.';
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
    const response = await fetch('./menu.json');
    if (!response.ok) throw new Error(`Could not load menu.json (${response.status}).`);
    menuData = await response.json();
  } catch (error) {
    menuRoot.textContent = `The menu could not be loaded. ${error.message}`;
    console.error('Menu loading failed:', error);
    return;
  }

  $('#search').addEventListener('input', event => {
    searchTerm = event.target.value;
    renderMenu();
  });
  $('#open-order').addEventListener('click', openOrderDialog);
  renderCategories();
  renderMenu();

  if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js')
      .catch(error => console.error('Menu service worker registration failed:', error));
  }
}

start();
