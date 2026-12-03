const $ = selector => document.querySelector(selector);
const dialog = $('#dialog');
const dialogContent = $('#dialog-content');
const profileDialog = $('#profile-dialog');
const profileDialogContent = $('#profile-dialog-content');
const reorderDialog = $('#reorder-dialog');
const reorderDialogContent = $('#reorder-dialog-content');
const menuRoot = $('#menu');
const cart = new Map();
const selectedOptions = new Map();
const labels = {
  en: {
    all: 'All', search: 'Search the menu', clearSearch: 'Clear search', selectLanguage: 'Language', categories: 'Menu categories',
    dietaryFilter: 'Dietary filter', allItems: 'All items', veg: 'Veg', nonVeg: 'Non-Veg',
    tagline: 'Fresh, fast & tasty',
    installPromptTitle: 'Install the Lassi Shop app',
    installPromptMessage: 'Add it to your home screen for quick access.',
    installApp: 'Install app', dismissInstallPrompt: 'Dismiss install suggestion',
    installInstructionsIos: 'In Safari, tap Share, then choose Add to Home Screen.',
    installInstructionsAndroid: 'Open your browser menu and choose Install app or Add to Home screen.',
    installInstructionsDesktop: 'Use the install icon in the address bar or choose Install from your browser menu.',
    installInstructionsGeneric: 'Open your browser menu and look for Install app or Add to Home screen.',
    noResults: 'No menu items match the selected filters.', searchHint: 'Try a shorter search or check the spelling.', add: 'Add',
    profile: 'Profile', createLocalProfile: 'Create local profile', editLocalProfile: 'Edit local profile',
    profileHelp: 'Save your details and recent orders on this device. No account or syncing; WhatsApp orders are not tracked as completed.',
    profilePrivacy: 'Stored only on this device. Anyone with access to this phone may see it.',
    saveProfile: 'Save profile', deleteProfile: 'Delete local profile',
    confirmDeleteProfile: 'Delete your profile and saved order history from this device? This cannot be undone.',
    profileSaved: 'Profile saved on this device.', profileNameRequired: 'Enter your name.',
    profilePhoneInvalid: 'Enter a valid phone number.',
    localDataUnavailable: 'Local profile storage is unavailable in this browser.',
    recentOrders: 'Recent orders',
    noRecentOrders: 'No orders saved on this device yet. Orders you place here will appear here.',
    clearOrderHistory: 'Clear history',
    confirmClearOrderHistory: 'Clear all recent orders saved on this device?',
    orderHistoryCleared: 'Order history cleared.',
    reorder: 'Reorder', reorderHelp: 'Choose a saved order to add its current items to your cart.',
    viewOrder: 'View order', orderPreview: 'Order preview', backToOrders: 'Back to orders',
    itemUnavailable: 'No longer available', priceUnavailable: 'Price unavailable',
    reorderReplaceCart: 'Replace your current cart with this saved order?',
    reorderSkipped: 'Some items or options are no longer available and were skipped.',
    reorderNoneAvailable: 'None of the saved items are available now.',
    orderHistorySaveFailed: 'Could not save this order for Reorder. It will still open in WhatsApp.',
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
    installPromptTitle: 'ಲಸ್ಸಿ ಶಾಪ್ ಆಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ',
    installPromptMessage: 'ತ್ವರಿತವಾಗಿ ತೆರೆಯಲು ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ಗೆ ಸೇರಿಸಿ.',
    installApp: 'ಆಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ', dismissInstallPrompt: 'ಇನ್‌ಸ್ಟಾಲ್ ಸೂಚನೆಯನ್ನು ಮುಚ್ಚಿ',
    installInstructionsIos: 'Safari ನಲ್ಲಿ Share ಒತ್ತಿ, ನಂತರ Add to Home Screen ಆಯ್ಕೆಮಾಡಿ.',
    installInstructionsAndroid: 'ಬ್ರೌಸರ್ ಮೆನು ತೆರೆಯಿರಿ ಮತ್ತು Install app ಅಥವಾ Add to Home screen ಆಯ್ಕೆಮಾಡಿ.',
    installInstructionsDesktop: 'ಅಡ್ರೆಸ್ ಬಾರ್‌ನ ಇನ್‌ಸ್ಟಾಲ್ ಐಕಾನ್ ಬಳಸಿ ಅಥವಾ ಬ್ರೌಸರ್ ಮೆನುವಿನಲ್ಲಿ Install ಆಯ್ಕೆಮಾಡಿ.',
    installInstructionsGeneric: 'ಬ್ರೌಸರ್ ಮೆನುವಿನಲ್ಲಿ Install app ಅಥವಾ Add to Home screen ಹುಡುಕಿ.',
    noResults: 'ಆಯ್ಕೆ ಮಾಡಿದ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಹೊಂದುವ ತಿನಿಸುಗಳು ಸಿಗಲಿಲ್ಲ.',
    searchHint: 'ಕಡಿಮೆ ಅಕ್ಷರಗಳನ್ನು ಬಳಸಿ ಅಥವಾ ಕಾಗುಣಿತ ಪರಿಶೀಲಿಸಿ.', add: 'ಸೇರಿಸಿ',
    profile: 'ಪ್ರೊಫೈಲ್', createLocalProfile: 'ಸ್ಥಳೀಯ ಪ್ರೊಫೈಲ್ ರಚಿಸಿ', editLocalProfile: 'ಸ್ಥಳೀಯ ಪ್ರೊಫೈಲ್ ತಿದ್ದು',
    profileHelp: 'ನಿಮ್ಮ ವಿವರಗಳು ಮತ್ತು ಇತ್ತೀಚಿನ ಆರ್ಡರ್‌ಗಳನ್ನು ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಿ. ಖಾತೆ ಅಥವಾ ಸಿಂಕ್ ಇಲ್ಲ; WhatsApp ಆರ್ಡರ್ ಪೂರ್ಣಗೊಂಡಿದೆಯೇ ಎಂದು ಟ್ರ್ಯಾಕ್ ಮಾಡುವುದಿಲ್ಲ.',
    profilePrivacy: 'ಈ ಸಾಧನದಲ್ಲಷ್ಟೇ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ. ಈ ಫೋನ್ ಬಳಸುವವರು ಇದನ್ನು ನೋಡಬಹುದು.',
    saveProfile: 'ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ', deleteProfile: 'ಸ್ಥಳೀಯ ಪ್ರೊಫೈಲ್ ಅಳಿಸಿ',
    confirmDeleteProfile: 'ಈ ಸಾಧನದಿಂದ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಉಳಿಸಿದ ಆರ್ಡರ್ ಇತಿಹಾಸ ಅಳಿಸಬೇಕೆ? ಇದನ್ನು ಹಿಂತಿರುಗಿಸಲಾಗುವುದಿಲ್ಲ.',
    profileSaved: 'ಪ್ರೊಫೈಲ್ ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.', profileNameRequired: 'ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
    profilePhoneInvalid: 'ಸರಿಯಾದ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
    localDataUnavailable: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳೀಯ ಪ್ರೊಫೈಲ್ ಸಂಗ್ರಹಣೆ ಲಭ್ಯವಿಲ್ಲ.',
    recentOrders: 'ಇತ್ತೀಚಿನ ಆರ್ಡರ್‌ಗಳು',
    noRecentOrders: 'ಈ ಸಾಧನದಲ್ಲಿ ಇನ್ನೂ ಆರ್ಡರ್‌ಗಳು ಉಳಿಸಿಲ್ಲ. ಇಲ್ಲಿ ಮಾಡುವ ಆರ್ಡರ್‌ಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
    clearOrderHistory: 'ಆರ್ಡರ್ ಇತಿಹಾಸ ತೆರವುಗೊಳಿಸಿ',
    confirmClearOrderHistory: 'ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಿದ ಎಲ್ಲಾ ಇತ್ತೀಚಿನ ಆರ್ಡರ್‌ಗಳನ್ನು ತೆರವುಗೊಳಿಸಬೇಕೆ?',
    orderHistoryCleared: 'ಆರ್ಡರ್ ಇತಿಹಾಸ ತೆರವುಗೊಳಿಸಲಾಗಿದೆ.',
    reorder: 'ಮತ್ತೆ ಆರ್ಡರ್ ಮಾಡಿ', reorderHelp: 'ಉಳಿಸಿದ ಆರ್ಡರ್‌ನ ಈಗ ಲಭ್ಯವಿರುವ ಐಟಂಗಳನ್ನು ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ.',
    viewOrder: 'ಆರ್ಡರ್ ನೋಡಿ', orderPreview: 'ಆರ್ಡರ್ ಪೂರ್ವವೀಕ್ಷಣೆ', backToOrders: 'ಆರ್ಡರ್‌ಗಳಿಗೆ ಹಿಂತಿರುಗಿ',
    itemUnavailable: 'ಈಗ ಲಭ್ಯವಿಲ್ಲ', priceUnavailable: 'ಬೆಲೆ ಲಭ್ಯವಿಲ್ಲ',
    reorderReplaceCart: 'ಈ ಆರ್ಡರ್‌ನಿಂದ ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಕಾರ್ಟ್ ಬದಲಾಯಿಸಬೇಕೆ?',
    reorderSkipped: 'ಕೆಲವು ಐಟಂಗಳು ಅಥವಾ ಆಯ್ಕೆಗಳು ಲಭ್ಯವಿಲ್ಲ; ಅವುಗಳನ್ನು ಬಿಟ್ಟಿದ್ದೇವೆ.',
    reorderNoneAvailable: 'ಉಳಿಸಿದ ಯಾವುದೇ ಐಟಂಗಳು ಈಗ ಲಭ್ಯವಿಲ್ಲ.',
    orderHistorySaveFailed: 'ಮತ್ತೆ ಆರ್ಡರ್ ಮಾಡಲು ಈ ಆರ್ಡರ್ ಉಳಿಸಲಾಗಲಿಲ್ಲ. ಆದರೂ WhatsApp ತೆರೆಯುತ್ತದೆ.',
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
    installPromptTitle: 'لسی شاپ ایپ انسٹال کریں',
    installPromptMessage: 'جلدی کھولنے کے لیے اسے ہوم اسکرین پر شامل کریں۔',
    installApp: 'ایپ انسٹال کریں', dismissInstallPrompt: 'انسٹال کی تجویز بند کریں',
    installInstructionsIos: 'Safari میں Share پر ٹیپ کریں، پھر Add to Home Screen منتخب کریں۔',
    installInstructionsAndroid: 'براؤزر مینو کھولیں اور Install app یا Add to Home screen منتخب کریں۔',
    installInstructionsDesktop: 'ایڈریس بار میں انسٹال آئیکن استعمال کریں یا براؤزر مینو سے Install منتخب کریں۔',
    installInstructionsGeneric: 'براؤزر مینو میں Install app یا Add to Home screen تلاش کریں۔',
    noResults: 'منتخب فلٹرز کے مطابق کوئی آئٹم نہیں ملا۔',
    searchHint: 'کم حروف سے تلاش کریں یا ہجے درست کریں۔', add: 'شامل کریں',
    profile: 'پروفائل', createLocalProfile: 'مقامی پروفائل بنائیں', editLocalProfile: 'مقامی پروفائل میں ترمیم',
    profileHelp: 'اپنی تفصیلات اور حالیہ آرڈرز اسی ڈیوائس پر محفوظ کریں۔ اکاؤنٹ یا سنک نہیں ہوگا؛ WhatsApp آرڈر مکمل ہونے کی تصدیق نہیں کرتا۔',
    profilePrivacy: 'صرف اسی ڈیوائس پر محفوظ ہے۔ اس فون تک رسائی رکھنے والا اسے دیکھ سکتا ہے۔',
    saveProfile: 'پروفائل محفوظ کریں', deleteProfile: 'مقامی پروفائل حذف کریں',
    confirmDeleteProfile: 'کیا اس ڈیوائس سے پروفائل اور محفوظ آرڈرز حذف کریں؟ اسے واپس نہیں کیا جا سکتا۔',
    profileSaved: 'پروفائل اسی ڈیوائس پر محفوظ ہوگیا۔', profileNameRequired: 'اپنا نام درج کریں۔',
    profilePhoneInvalid: 'درست فون نمبر درج کریں۔',
    localDataUnavailable: 'اس براؤزر میں مقامی پروفائل اسٹوریج دستیاب نہیں۔',
    recentOrders: 'حالیہ آرڈرز',
    noRecentOrders: 'اس ڈیوائس پر ابھی کوئی آرڈر محفوظ نہیں۔ یہاں کیے گئے آرڈر یہاں دکھائی دیں گے۔',
    clearOrderHistory: 'آرڈر ہسٹری صاف کریں',
    confirmClearOrderHistory: 'کیا اس ڈیوائس پر محفوظ تمام حالیہ آرڈرز صاف کریں؟',
    orderHistoryCleared: 'آرڈر ہسٹری صاف کردی گئی۔',
    reorder: 'دوبارہ آرڈر', reorderHelp: 'محفوظ آرڈر کے دستیاب آئٹمز اپنے کارٹ میں شامل کریں۔',
    viewOrder: 'آرڈر دیکھیں', orderPreview: 'آرڈر کا پیش منظر', backToOrders: 'آرڈرز پر واپس',
    itemUnavailable: 'اب دستیاب نہیں', priceUnavailable: 'قیمت دستیاب نہیں',
    reorderReplaceCart: 'کیا موجودہ کارٹ کو اس محفوظ آرڈر سے بدلیں؟',
    reorderSkipped: 'کچھ آئٹمز یا آپشنز دستیاب نہیں، انہیں چھوڑ دیا گیا۔',
    reorderNoneAvailable: 'محفوظ کردہ کوئی آئٹم اب دستیاب نہیں۔',
    orderHistorySaveFailed: 'یہ آرڈر دوبارہ آرڈر کے لیے محفوظ نہیں ہوسکا۔ WhatsApp پھر بھی کھلے گا۔',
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
let localDatabasePromise;
let localProfile = null;
let localDatabaseUnavailable = false;
let deferredInstallPrompt = null;
let installPromptDismissed = false;
const LOCAL_DATABASE_NAME = 'lassi-shop-local';
const LOCAL_DATABASE_VERSION = 1;
const MAX_RECENT_ORDERS = 10;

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

function menuImagePath(item, option, line = {}) {
  return option?.image || line.optionImage || item?.image || line.itemImage || '';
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
  $('#install-prompt-title').textContent = t('installPromptTitle');
  $('#install-prompt-message').textContent = t('installPromptMessage');
  $('#install-app').textContent = t('installApp');
  $('#dismiss-install-prompt').setAttribute('aria-label', t('dismissInstallPrompt'));
  const installHelp = $('#install-prompt-help');
  if (!installHelp.hidden) installHelp.textContent = installInstructions();
  $('#reorder-button').setAttribute('aria-label', t('reorder'));
  $('#reorder-button').title = t('reorder');
  $('#view-cart').textContent = t('viewCart');
  $('#open-order').textContent = t('placeOrder');
  renderProfileButton();
  renderDietaryFilter();
  renderCategories();
  renderMenu();
}

function isAppInstalled() {
  return Boolean(
    window.matchMedia?.('(display-mode: standalone)')?.matches
    || navigator.standalone === true
  );
}

function installInstructions() {
  const userAgent = navigator.userAgent || '';
  const isAppleTouchDevice = /iPhone|iPad|iPod/i.test(userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isAppleTouchDevice) return t('installInstructionsIos');
  if (/Android/i.test(userAgent)) return t('installInstructionsAndroid');
  if (/Macintosh|Windows|Linux|X11/i.test(userAgent)) return t('installInstructionsDesktop');
  return t('installInstructionsGeneric');
}

function initializeInstallPrompt() {
  const installPrompt = $('#install-prompt');
  const installButton = $('#install-app');
  const dismissButton = $('#dismiss-install-prompt');
  const installHelp = $('#install-prompt-help');
  installPrompt.hidden = isAppInstalled();

  installButton.addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      installHelp.textContent = installInstructions();
      installHelp.hidden = false;
      return;
    }

    const installEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === 'accepted') {
        installPrompt.hidden = true;
      } else {
        installHelp.textContent = installInstructions();
        installHelp.hidden = false;
      }
    } catch (error) {
      console.error('The app install prompt could not be shown:', error);
      installHelp.textContent = installInstructions();
      installHelp.hidden = false;
    }
  });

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

function showDialog(targetDialog, content, title, helpText, titleId) {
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
  profileButton.setAttribute('aria-label', name ? `${t('profile')}: ${name}` : t('profile'));
  profileButton.title = t('profile');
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
      quantity: line.quantity
    });
  }

  if (!availableLines.length) {
    status.textContent = t('reorderNoneAvailable');
    return;
  }
  if (cart.size && !window.confirm(t('reorderReplaceCart'))) return;

  cart.clear();
  for (const line of availableLines) {
    cart.set(cartKey(line.itemId, line.optionId), line);
    if (line.optionId) selectedOptions.set(line.itemId, line.optionId);
  }
  reorderDialog.close();
  renderMenu();
  openCartDialog();
  if (skipped) dialogContent.append(element('p', 'dialog-status', t('reorderSkipped')));
}

async function renderRecentOrders(container, status, clearButton) {
  container.replaceChildren();
  clearButton.hidden = true;

  try {
    const orders = await readRecentOrders();
    if (!orders.length) {
      container.append(element('p', 'empty-state', t('noRecentOrders')));
      return;
    }
    clearButton.hidden = false;
    const locale = currentLanguage === 'kn' ? 'kn-IN' : currentLanguage === 'ur' ? 'ur-IN' : 'en-IN';
    for (const order of orders) {
      const card = element('article', 'saved-order');
      const details = element('div', 'saved-order-details');
      const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })
        .format(new Date(order.createdAt));
      details.append(element('strong', '', date));
      const lines = Array.isArray(order.lines) ? order.lines : [];
      const quantity = lines.reduce(
        (total, line) => total + (Number.isSafeInteger(line?.quantity) && line.quantity > 0 ? line.quantity : 0),
        0
      );
      details.append(element('span', 'saved-order-count', `${quantity} ${quantity === 1 ? t('item') : t('items')}`));
      const itemList = element('ul', 'saved-order-items');
      for (const line of lines) {
        if (!line || typeof line.itemId !== 'string' || !Number.isSafeInteger(line.quantity) || line.quantity < 1) continue;
        const item = currentMenuItem(line.itemId, true);
        const option = item?.options?.find(candidate => candidate.id === line.optionId);
        const itemName = item ? localizedItem(item).name : line.itemName || line.itemId;
        const optionName = option
          ? localizedOption(option)
          : line.optionName || (line.optionId ? line.optionId : '');
        itemList.append(element(
          'li',
          'saved-order-item',
          `${line.quantity} × ${itemName}${optionName ? ` · ${optionName}` : ''}`
        ));
      }
      details.append(itemList);
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.setAttribute('aria-label', `${t('viewOrder')}: ${date}`);
      card.addEventListener('click', () => openOrderPreview(order));
      card.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        openOrderPreview(order);
      });
      card.append(details, element('span', 'saved-order-open', t('viewOrder')));
      container.append(card);
    }
  } catch (error) {
    console.error('Recent orders could not be loaded:', error);
    status.textContent = t('localDataUnavailable');
  }
}

function openOrderPreview(order) {
  showDialog(reorderDialog, reorderDialogContent, t('orderPreview'), '', 'reorder-dialog-title');
  const back = button(t('backToOrders'), 'button button-outline order-preview-back', openReorderDialog);
  const locale = currentLanguage === 'kn' ? 'kn-IN' : currentLanguage === 'ur' ? 'ur-IN' : 'en-IN';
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
    const itemName = item ? localizedItem(item).name : line.itemName || line.itemId;
    const optionName = option
      ? localizedOption(option)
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
      image.src = imagePath.startsWith('blob:') ? imagePath : new URL(imagePath, document.baseURI).href;
      photo.append(image);
    }

    const details = element('div', 'order-preview-item-details');
    details.append(element('strong', 'order-preview-item-name', itemName));
    if (optionName) details.append(element('span', 'order-preview-option', optionName));
    details.append(element('span', 'order-preview-quantity', `${line.quantity} ${line.quantity === 1 ? t('item') : t('items')}`));
    if (!resolved) details.append(element('span', 'order-preview-unavailable', t('itemUnavailable')));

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
      : t('priceUnavailable');
    const row = element('li', `order-preview-item${resolved ? '' : ' is-unavailable'}`);
    row.append(photo, details, element('span', 'order-preview-line-price', price));
    itemList.append(row);
  }

  if (!itemList.childElementCount) {
    itemList.append(element('li', 'empty-state', t('reorderNoneAvailable')));
  }
  const status = element('p', 'dialog-status');
  status.setAttribute('role', 'alert');
  const actions = element('div', 'order-preview-actions');
  actions.append(button(t('reorder'), 'button button-primary', () => reorderSavedOrder(order, status)));
  reorderDialogContent.append(back);
  if (Number.isFinite(orderDate.getTime())) {
    reorderDialogContent.append(element(
      'p',
      'order-preview-date',
      new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(orderDate)
    ));
  }
  reorderDialogContent.append(itemList);
  if (pricedLineCount) reorderDialogContent.append(element('p', 'order-preview-total', `${t('subtotal')}: ₹${subtotal}`));
  reorderDialogContent.append(status, actions);
}

async function openReorderDialog() {
  showDialog(reorderDialog, reorderDialogContent, t('reorder'), t('reorderHelp'), 'reorder-dialog-title');
  const status = element('p', 'dialog-status');
  status.setAttribute('role', 'alert');
  const orderHistory = element('section', 'order-history');
  const historyHeading = element('div', 'order-history-heading');
  historyHeading.append(element('h3', 'order-history-title', t('recentOrders')));
  const orderList = element('div', 'order-history-list');
  const clearOrders = button(t('clearOrderHistory'), 'button button-outline clear-history-button', async () => {
    if (!window.confirm(t('confirmClearOrderHistory'))) return;
    clearOrders.disabled = true;
    try {
      await clearRecentOrders();
      await renderRecentOrders(orderList, status, clearOrders);
      status.textContent = t('orderHistoryCleared');
    } catch (error) {
      console.error('Recent orders could not be cleared:', error);
      status.textContent = t('localDataUnavailable');
    } finally {
      clearOrders.disabled = false;
    }
  });
  clearOrders.hidden = true;
  historyHeading.append(clearOrders);
  orderHistory.append(historyHeading, orderList);
  reorderDialogContent.append(orderHistory, status);
  if (!reorderDialog.open) reorderDialog.showModal();
  if (localDatabaseUnavailable) {
    orderList.append(element('p', 'empty-state', t('localDataUnavailable')));
  } else {
    await renderRecentOrders(orderList, status, clearOrders);
  }
}

async function openProfileDialog() {
  showDialog(
    profileDialog,
    profileDialogContent,
    localProfile ? t('editLocalProfile') : t('createLocalProfile'),
    t('profileHelp'),
    'profile-dialog-title'
  );
  profileDialogContent.append(element('p', 'profile-privacy', t('profilePrivacy')));
  const form = document.createElement('form');
  form.className = 'order-form';
  const name = field(t('name'), localProfile?.name || '', () => {}, 'text', t('yourName'));
  name.input.required = true;
  name.input.autocomplete = 'name';
  const phone = field(t('phone'), localProfile?.phone || '', () => {}, 'tel', t('yourPhone'));
  phone.input.required = true;
  phone.input.inputMode = 'tel';
  phone.input.autocomplete = 'tel';
  const address = element('label', 'field', t('address'));
  const addressInput = document.createElement('textarea');
  addressInput.value = localProfile?.address || '';
  addressInput.placeholder = t('addressPlaceholder');
  addressInput.autocomplete = 'street-address';
  address.append(addressInput);

  const status = element('p', 'dialog-status');
  status.setAttribute('role', 'alert');
  if (localDatabaseUnavailable) status.textContent = t('localDataUnavailable');
  const actions = element('div', 'dialog-actions');
  if (localProfile) {
    actions.append(button(t('deleteProfile'), 'button button-outline', async () => {
      if (!window.confirm(t('confirmDeleteProfile'))) return;
      try {
        await deleteLocalProfileAndOrders();
        localProfile = null;
        localDatabaseUnavailable = false;
        renderProfileButton();
        await openProfileDialog();
      } catch (error) {
        console.error('Local profile could not be deleted:', error);
        status.textContent = t('localDataUnavailable');
      }
    }));
  }
  const save = element('button', 'button button-primary', t('saveProfile'));
  save.type = 'submit';
  actions.append(save);
  form.append(name.label, phone.label, address, status, actions);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const phoneDigits = phone.input.value.replace(/\D/g, '');
    if (!name.input.value.trim()) {
      status.textContent = t('profileNameRequired');
      return;
    }
    if (phoneDigits.length < 10) {
      status.textContent = t('profilePhoneInvalid');
      return;
    }
    save.disabled = true;
    try {
      const savedProfile = {
        name: name.input.value.trim(),
        phone: phone.input.value.trim(),
        address: addressInput.value.trim()
      };
      await writeLocalProfile(savedProfile);
      localProfile = savedProfile;
      localDatabaseUnavailable = false;
      renderProfileButton();
      $('#profile-dialog-title').textContent = t('editLocalProfile');
      status.textContent = t('profileSaved');
    } catch (error) {
      console.error('Local profile could not be saved:', error);
      status.textContent = t('localDataUnavailable');
    } finally {
      save.disabled = false;
    }
  });
  profileDialogContent.append(form);
  if (!profileDialog.open) profileDialog.showModal();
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

  const imagePath = menuImagePath(item, selectedOption);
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
  showDialog(dialog, dialogContent, t('yourCart'), t('cartHelp'), 'dialog-title');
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
  showDialog(dialog, dialogContent, t('orderTitle'), t('orderHelp'), 'dialog-title');
  const form = document.createElement('form');
  form.className = 'order-form';
  const details = {
    name: localProfile?.name || '',
    phone: localProfile?.phone || '',
    address: localProfile?.address || '',
    orderType: 'delivery'
  };
  const name = field(t('nameOptional'), details.name, value => { details.name = value; }, 'text', t('yourName'));
  const phone = field(t('phone'), details.phone, value => { details.phone = value; }, 'tel', t('yourPhone'));
  phone.input.required = true;
  phone.input.inputMode = 'tel';
  phone.input.autocomplete = 'tel';
  const address = element('label', 'field', t('address'));
  const addressInput = document.createElement('textarea');
  addressInput.value = details.address;
  address.classList.add('order-address');
  addressInput.placeholder = t('addressPlaceholder');
  addressInput.autocomplete = 'street-address';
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
    submit.disabled = true;
    const lines = Array.from(cart.values(), ({ itemId, optionId, quantity }) => {
      const item = currentMenuItem(itemId, true);
      const option = item?.options?.find(candidate => candidate.id === optionId);
      return {
        itemId,
        optionId,
        quantity,
        itemName: item?.name || itemId,
        optionName: option?.name || '',
        itemImage: item?.image || '',
        optionImage: option?.image || ''
      };
    });
    writeRecentOrder(lines).catch(error => {
      console.error('Order could not be saved for Reorder:', error);
    });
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
  $('#view-cart').addEventListener('click', openCartDialog);
  $('#open-order').addEventListener('click', openOrderDialog);
  $('#reorder-button').addEventListener('click', openReorderDialog);
  $('#profile-button').addEventListener('click', openProfileDialog);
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

initializeInstallPrompt();
start();
