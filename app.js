const FIREBASE_URL = 'https://delefary-fast-default-rtdb.firebaseio.com';
const ADMIN_PHONE = '0594041828';
const ADMIN_WHATSAPP = '970594041828';

// إيقاف الجلب العام لحماية خصوصية الزبائن لحين تفعيل الصلاحيات
const PUBLIC_TRACKING_ENABLED = false;

const FEATURED_STORES_BY_CATEGORY = {
  restaurants: [
    { label: 'شاورما أمجد', area: 'خانيونس النص', value: 'شاورما أمجد - خانيونس النص' },
    { label: 'مطعم العف', area: 'خانيونس النص', value: 'مطعم العف - خانيونس النص' },
    { label: 'مطعم سنابل', area: 'خانيونس النص', value: 'مطعم سنابل - خانيونس النص' },
    { label: 'مطعم ماي برجر', area: 'خانيونس النص', value: 'مطعم ماي برجر - خانيونس النص' }
  ],
  supermarkets: [
    { label: 'سوبر ماركت عبود', area: 'دير البلح', value: 'سوبر ماركت عبود - دير البلح' },
    { label: 'سوبر ماركت الشام', area: 'دير البلح', value: 'سوبر ماركت الشام - دير البلح' },
    { label: 'سوبر ماركت ابو حسونة', area: 'خانيونس', value: 'سوبر ماركت ابو حسونة - خانيونس' },
    { label: 'سوبر ماركت القدرة', area: 'خانيونس', value: 'سوبر ماركت القدرة - خانيونس' }
  ],
  sweets: [
    { label: 'نابلسية الشيخ', area: 'حلويات', value: 'نابلسية الشيخ' },
    { label: 'جوز ولوز', area: 'حلويات', value: 'جوز ولوز' },
    { label: 'حلواني', area: 'حلويات', value: 'حلواني' },
    { label: 'المزنر', area: 'حلويات', value: 'المزنر' }
  ],
  cosmetics: [
    { label: 'كوزماتيك محمود أبو لبدة', area: 'خانيونس', value: 'كوزماتيك محمود أبو لبدة - خانيونس' },
    { label: 'كوزماتيك حمودة', area: 'خانيونس', value: 'كوزماتيك حمودة - خانيونس' },
    { label: 'مملكة الياسمين', area: 'بلد خانيونس', value: 'مملكة الياسمين - بلد خانيونس' }
  ],
  boutiques: [
    { label: 'بوتيك محمد شوقي', area: 'خانيونس', value: 'بوتيك محمد شوقي - خانيونس' },
    { label: 'بوتيك سنتر كريم', area: 'خانيونس', value: 'بوتيك سنتر كريم - خانيونس' }
  ]
};

function setSafeText(el, text) {
  if (el) el.textContent = String(text ?? '');
}

// 1. جلب الطلبات معطل عاماً لحماية الخصوصية
async function getOrders() {
  if (!PUBLIC_TRACKING_ENABLED) return [];
  return [];
}

// 2. حفظ أو تحديث طلب في Firebase (موقوف لحين تفعيل المصادقة والصلاحيات)
async function saveOrderToFirebase(_orderId, _orderData, _method = 'PUT') {
  throw new Error('الكتابة المباشرة متوقفة مؤقتاً لحماية بيانات الطلبات');
}

async function deleteOrderFromFirebase(_orderId) {
  throw new Error('الحذف المباشر متوقف مؤقتاً لحماية بيانات الطلبات');
}

async function clearAllOrdersFromFirebase() {
  throw new Error('الحذف الجماعي متوقف مؤقتاً لحماية بيانات الطلبات');
}

// 3. صفحة الزبون: إرسال طلب جديد (فتح واتساب تلقائياً + بطاقة تأكيد)
const orderForm = document.getElementById('orderForm');
const orderCreatedMsg = document.getElementById('orderCreatedMsg');
const smsFallbackBtn = document.getElementById('smsFallbackBtn');

function buildOrderText({ orderId, route, storeName, items, customerName, phone, address }) {
  return `طلب ديلفري ع السريع (وين ما تكون بنوصلك)
رقم مرجعي مؤقت: #${orderId}
المسار: ${route}
المحل: ${storeName}
الأغراض: ${items}
الاسم: ${customerName}
الجوال: ${phone}
العنوان: ${address}`;
}

function buildSmsLink() {
  const route = document.getElementById('route')?.value || '';
  const storeName = document.getElementById('storeName')?.value.trim() || '';
  const items = document.getElementById('items')?.value.trim() || '';
  const customerName = document.getElementById('customerName')?.value.trim() || '';
  const phone = document.getElementById('phone')?.value.trim() || '';
  const address = document.getElementById('address')?.value.trim() || '';

  const text = buildOrderText({
    orderId: 'SMS',
    route,
    storeName,
    items,
    customerName,
    phone,
    address
  });

  return `sms:${ADMIN_PHONE}?body=${encodeURIComponent(text)}`;
}

if (smsFallbackBtn) {
  smsFallbackBtn.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.href = buildSmsLink();
  });
}

function renderTemporaryOrderNotice(container, orderId, waUrl) {
  if (!container) return;
  container.innerHTML = '';

  const box = document.createElement('div');
  box.className = 'order-confirm-banner';

  const topRow = document.createElement('div');
  topRow.className = 'order-confirm-head';

  const badge = document.createElement('span');
  badge.className = 'pill-badge';
  setSafeText(badge, 'تم تجهيز الطلب');

  const refCode = document.createElement('strong');
  setSafeText(refCode, `رقم مرجعي: #${orderId}`);
  topRow.append(badge, refCode);

  const title = document.createElement('h3');
  setSafeText(title, 'اذهب الآن لإرسال طلبك وتأكيده');

  const desc = document.createElement('p');
  setSafeText(
    desc,
    'تمت محاولة فتح واتساب تلقائياً؛ إذا لم يفتح انقر على الزر أدناه، أو استخدم «الرجوع إلى الأعلى» للوصول لشريط التنقل.'
  );

  const actions = document.createElement('div');
  actions.className = 'order-confirm-actions';

  const waBtn = document.createElement('a');
  waBtn.href = waUrl;
  waBtn.target = '_blank';
  waBtn.rel = 'noopener';
  waBtn.className = 'btn-whatsapp';
  setSafeText(waBtn, 'انقر للذهاب إلى واتساب ←');

  const topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'btn-accent';
  setSafeText(topBtn, 'الرجوع إلى الأعلى ↑');
  topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  actions.append(waBtn, topBtn);
  box.append(topRow, title, desc, actions);
  container.appendChild(box);
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

if (orderForm) {
  orderForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const submitBtn = orderForm.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'جاري فتح واتساب...';
    }

    const orderId = String(Math.floor(100000 + Math.random() * 900000));
    const payload = {
      orderId,
      route: document.getElementById('route')?.value || '',
      storeName: document.getElementById('storeName')?.value.trim() || '',
      items: document.getElementById('items')?.value.trim() || '',
      customerName: document.getElementById('customerName')?.value.trim() || '',
      phone: document.getElementById('phone')?.value.trim() || '',
      address: document.getElementById('address')?.value.trim() || ''
    };

    const message = buildOrderText(payload);
    const waUrl = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`;

    renderTemporaryOrderNotice(orderCreatedMsg, orderId, waUrl);

    // محاولة فتح واتساب تلقائياً، مع fallback مباشر إذا منعت المتصفحات النوافذ المنبثقة
    const opened = window.open(waUrl, '_blank', 'noopener');
    if (!opened) {
      window.location.href = waUrl;
    }

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'إرسال الطلب عبر واتساب 💬';
    }
  });
}

// 4. لوحة الإدارة (admin.html): إيقاف الوصول المفتوح لحين تفعيل صلاحيات الموظفين
async function renderAdminOrders() {
  const container =
    document.getElementById('adminOrdersList') ||
    document.getElementById('ordersContainer') ||
    document.getElementById('adminOrders');

  if (!container) return;

  container.innerHTML = '';
  const box = document.createElement('div');
  box.className = 'alert-box';

  const strong = document.createElement('strong');
  setSafeText(strong, 'تم إيقاف عرض الطلبات المفتوح في لوحة الإدارة لحماية بيانات الزبائن.');

  const p = document.createElement('p');
  p.style.marginTop = '6px';
  setSafeText(
    p,
    'يتم استقبال الطلبات وتنسيق التحويل اليدوي حالياً عبر واتساب لحين ربط صلاحيات الموظفين المسجّلين.'
  );

  box.append(strong, p);
  container.appendChild(box);
}

// 5. أزرار الفئات + إظهار صندوق المحلات عند الضغط فقط + المساعدة عبر واتساب
function initCategoryButtonsAndHelp() {
  const filterBtns = document.querySelectorAll('#storeFilterTabs .filter-btn');
  const drawer = document.getElementById('categoryStoresDrawer');
  const drawerTitle = document.getElementById('categoryDrawerTitle');
  const drawerList = document.getElementById('categoryStoresList');
  const closeDrawerBtn = document.getElementById('closeCategoryDrawerBtn');
  const storeNameInput = document.getElementById('storeName');
  const itemsInput = document.getElementById('items');
  const routeSelect = document.getElementById('route');
  const assistedWhatsappBtn = document.getElementById('assistedWhatsappBtn');

  function hideDrawer() {
    if (drawer) drawer.hidden = true;
    if (drawerList) drawerList.innerHTML = '';
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.dataset.category;
      const stores = category ? FEATURED_STORES_BY_CATEGORY[category] : null;

      if (!category || category === 'all' || !stores) {
        hideDrawer();
        return;
      }

      if (drawerTitle) {
        setSafeText(drawerTitle, `محلات ${btn.textContent.trim()}`);
      }

      if (drawerList) {
        drawerList.innerHTML = '';
        stores.forEach((s) => {
          const li = document.createElement('li');
          const itemBtn = document.createElement('button');
          itemBtn.type = 'button';
          itemBtn.className = 'store-item-btn';

          const labelSpan = document.createElement('span');
          setSafeText(labelSpan, s.label);

          const areaSmall = document.createElement('small');
          setSafeText(areaSmall, s.area);

          itemBtn.append(labelSpan, areaSmall);
          itemBtn.addEventListener('click', () => {
            if (storeNameInput) {
              storeNameInput.value = s.value;
              storeNameInput.classList.add('input-autofilled');
              setTimeout(() => storeNameInput.classList.remove('input-autofilled'), 1200);
            }

            if (routeSelect && s.area.includes('دير البلح')) {
              routeSelect.value = 'من دير البلح إلى خانيونس';
            }

            if (itemsInput) {
              itemsInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
              itemsInput.focus();
            }
          });

          li.appendChild(itemBtn);
          drawerList.appendChild(li);
        });
      }

      if (drawer) drawer.hidden = false;
    });
  });

  closeDrawerBtn?.addEventListener('click', () => {
    hideDrawer();
    const allBtn = document.querySelector('#storeFilterTabs .filter-btn[data-category="all"]');
    if (allBtn) {
      filterBtns.forEach((b) => b.classList.remove('active'));
      allBtn.classList.add('active');
    }
  });

  if (assistedWhatsappBtn) {
    assistedWhatsappBtn.addEventListener('click', () => {
      const route = routeSelect?.value || 'غير محدد';
      const storeName = storeNameInput?.value.trim() || 'لم يُحدد بعد';
      const items = itemsInput?.value.trim() || 'محتاج مساعدة في تحديد الأغراض';
      const customerName = document.getElementById('customerName')?.value.trim() || '';
      const phone = document.getElementById('phone')?.value.trim() || '';
      const address = document.getElementById('address')?.value.trim() || 'غير مذكور';

      if (!customerName || !phone) {
        const proceed = confirm('الاسم أو رقم الجوال ناقصين، بدك تكمل وتفتح واتساب عادي؟');
        if (!proceed) return;
      }

      const message = `مرحباً ديلفري ع السريع (وين ما تكون بنوصلك)، محتاج مساعدة لتوفير طلبي:
- المسار: ${route}
- المحل/المطعم: ${storeName}
- الأغراض: ${items}
- الاسم: ${customerName || 'غير مذكور'}
- الجوال: ${phone || 'غير مذكور'}
- العنوان: ${address}`;

      window.open(
        `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`,
        '_blank',
        'noopener'
      );
    });
  }
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('تعذر تسجيل Service Worker:', err);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initCategoryButtonsAndHelp();
  renderAdminOrders();
  registerServiceWorker();
});