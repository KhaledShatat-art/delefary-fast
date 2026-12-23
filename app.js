const FIREBASE_URL = 'https://delefary-fast-default-rtdb.firebaseio.com';
const ADMIN_PHONE = '0594041828';
const ADMIN_WHATSAPP = '970594041828';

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

// 1. جلب جميع الطلبات من Firebase
async function getOrders() {
  try {
    const res = await fetch(`${FIREBASE_URL}/orders.json`);
    if (!res.ok) throw new Error('فشل جلب الطلبات');
    const data = await res.json();
    if (!data) return [];
    return Object.keys(data)
      .map((key) => ({ ...data[key], id: data[key].id || key }))
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  } catch (err) {
    console.error('خطأ في الاتصال بقاعدة البيانات:', err);
    return [];
  }
}

// 2. حفظ أو تحديث طلب في Firebase
async function saveOrderToFirebase(orderId, orderData, method = 'PUT') {
  const res = await fetch(`${FIREBASE_URL}/orders/${orderId}.json`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData)
  });
  if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
  return await res.json();
}

// حذف طلب واحد من Firebase
async function deleteOrderFromFirebase(orderId) {
  const res = await fetch(`${FIREBASE_URL}/orders/${orderId}.json`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
  return await res.json();
}

// حذف جميع الطلبات من Firebase
async function clearAllOrdersFromFirebase() {
  const res = await fetch(`${FIREBASE_URL}/orders.json`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
  return await res.json();
}

// 3. صفحة الزبون: إرسال طلب جديد
const orderForm = document.getElementById('orderForm');
const orderCreatedMsg = document.getElementById('orderCreatedMsg');
const smsFallbackBtn = document.getElementById('smsFallbackBtn');

function buildSmsLink() {
  const route = document.getElementById('route')?.value || '';
  const storeName = document.getElementById('storeName')?.value.trim() || '';
  const items = document.getElementById('items')?.value.trim() || '';
  const customerName = document.getElementById('customerName')?.value.trim() || '';
  const phone = document.getElementById('phone')?.value.trim() || '';
  const address = document.getElementById('address')?.value.trim() || '';

  const text = `طلب ديلفري ع السريع (وين ما تكون بنوصلك):
المسار: ${route}
المحل: ${storeName}
الأغراض: ${items}
الاسم: ${customerName}
الجوال: ${phone}
العنوان: ${address}`;

  return `sms:${ADMIN_PHONE}?body=${encodeURIComponent(text)}`;
}

if (smsFallbackBtn) {
  smsFallbackBtn.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.href = buildSmsLink();
  });
}

if (orderForm) {
  orderForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = orderForm.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'جاري إرسال الطلب...';
    }

    const orderId = String(Math.floor(1000 + Math.random() * 9000));
    const newOrder = {
      id: orderId,
      route: document.getElementById('route').value,
      storeName: document.getElementById('storeName').value.trim(),
      items: document.getElementById('items').value.trim(),
      customerName: document.getElementById('customerName').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      address: document.getElementById('address').value.trim(),
      status: 'بانتظار التسعير',
      itemPrice: '',
      deliveryFee: '',
      eta: '',
      senderPhone: '',
      timestamp: Date.now(),
      createdAt: new Date().toLocaleString('ar-EG')
    };

    try {
      await saveOrderToFirebase(orderId, newOrder, 'PUT');
      orderForm.reset();

      if (orderCreatedMsg) {
        orderCreatedMsg.innerHTML = `
          <div class="alert-success" style="margin-top:14px;padding:14px;border-radius:12px;background:#ecfdf5;border:1px solid #10b981;color:#065f46;">
            ✅ <strong>تم استلام طلبك بنجاح!</strong><br/>
            رقم طلبك هو: <strong style="font-size:1.2rem;">${orderId}</strong><br/>
            <small>احتفظ بالرقم لمتابعة التسعيرة وتأكيد التحويل في صفحة الدفع.</small>
            <div style="margin-top:12px;">
              <a href="pay.html?order=${orderId}" class="btn-main">متابعة الطلب والدفع الآن ←</a>
            </div>
          </div>
        `;
      }

      const searchInput = document.getElementById('searchInput');
      if (searchInput) {
        searchInput.value = orderId;
        renderTrackResult(orderId);
      }
    } catch (err) {
      console.error('فشل إرسال الطلب:', err);
      if (orderCreatedMsg) {
        orderCreatedMsg.innerHTML = `
          <div class="alert-error" style="margin-top:14px;padding:14px;border-radius:12px;background:#fef2f2;border:1px solid #ef4444;color:#991b1b;">
            ❌ تعذر إرسال الطلب، تأكد من اتصال الإنترنت أو استخدم زر SMS بالأسفل.
          </div>
        `;
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'إرسال الطلب الآن ⚡';
      }
    }
  });
}

// 4. صفحة الزبون: تتبع الطلب وتأكيد التحويل (pay.html)
const trackForm = document.getElementById('trackForm');
const trackResult = document.getElementById('trackResult');

function renderOrderSteps(status = '') {
  const steps = ['بانتظار التسعير', 'بانتظار التحويل', 'قيد التوصيل', 'تم التسليم'];
  let activeIndex = 0;

  if (status.includes('التحويل')) activeIndex = 1;
  if (status.includes('قيد التوصيل')) activeIndex = 2;
  if (status.includes('تم التسليم')) activeIndex = 3;

  return `
    <div class="order-steps">
      ${steps
        .map((label, idx) => {
          const cls = idx < activeIndex ? 'done' : idx === activeIndex ? 'current' : '';
          return `<div class="order-step ${cls}">${label}</div>`;
        })
        .join('')}
    </div>
  `;
}

function copyOrderId(orderId) {
  navigator.clipboard?.writeText(String(orderId));
  alert(`تم نسخ رقم الطلب: #${orderId}`);
}

async function confirmTransfer(orderId) {
  const inputEl = document.getElementById(`senderPhone-${orderId}`);
  const senderPhone = inputEl ? inputEl.value.trim() : '';

  if (!senderPhone) {
    alert('يرجى إدخال الرقم الذي قمت بالتحويل منه أولاً.');
    return;
  }

  try {
    await saveOrderToFirebase(
      orderId,
      {
        senderPhone,
        status: 'تم إرسال التحويل - بانتظار التحقق',
        transferredAt: new Date().toLocaleString('ar-EG')
      },
      'PATCH'
    );
    alert('تم تسجيل بيانات التحويل بنجاح! سيقوم فريقنا بالتحقق والبدء بالتوصيل.');
    renderTrackResult(orderId);
  } catch (err) {
    console.error('خطأ في تسجيل التحويل:', err);
    alert('تعذر تسجيل التحويل الآن، حاول مرة أخرى.');
  }
}

function openWhatsappConfirmation(orderId, customerName, total) {
  const inputEl = document.getElementById(`senderPhone-${orderId}`);
  const senderPhone = inputEl ? inputEl.value.trim() : '';
  const fromText = senderPhone ? ` من الرقم: ${senderPhone}` : '';

  const msg = encodeURIComponent(
    `مرحباً، قمت بتحويل مبلغ ${total} شيكل عبر Jawwal Pay للطلب رقم #${orderId} (${customerName})${fromText}.`
  );
  window.open(`https://wa.me/${ADMIN_WHATSAPP}?text=${msg}`, '_blank');
}

async function renderTrackResult(query) {
  if (!trackResult) return;
  const cleanQuery = query.trim();
  if (!cleanQuery) return;

  trackResult.innerHTML = `<p style="text-align:center;padding:16px;">جاري البحث عن طلبك...</p>`;

  const orders = await getOrders();
  const matched = orders.filter(
    (o) => String(o.id) === cleanQuery || String(o.phone).includes(cleanQuery)
  );

  if (matched.length === 0) {
    trackResult.innerHTML = `
      <div class="empty-state">
        <span>🔍</span>
        <p>لم يتم العثور على طلب مطابق للرقم <strong>${cleanQuery}</strong>.</p>
      </div>
    `;
    return;
  }

  trackResult.innerHTML = matched
    .map((order) => {
      const itemPrice = Number(order.itemPrice) || 0;
      const deliveryFee = Number(order.deliveryFee) || 0;
      const total = itemPrice + deliveryFee;
      const hasPrice = itemPrice > 0 || deliveryFee > 0;
      const safeName = String(order.customerName || '').replace(/'/g, '');

      return `
        <div class="order-card" style="border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-top:12px;background:#fff;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:8px;">
              <strong>طلب #${order.id}</strong>
              <button type="button" class="btn-mini-copy" onclick="copyOrderId('${order.id}')">نسخ الرقم</button>
            </div>
            <span class="pill-badge">${order.status || 'بانتظار التسعير'}</span>
          </div>
          ${renderOrderSteps(order.status)}
          <p><strong>المسار:</strong> ${order.route}</p>
          <p><strong>المحل:</strong> ${order.storeName}</p>
          <p><strong>الأغراض:</strong> ${order.items}</p>
          <p><strong>العنوان:</strong> ${order.address}</p>
          ${order.eta ? `<p><strong>الوقت المتوقع:</strong> ${order.eta}</p>` : ''}
          ${order.senderPhone ? `<p><strong>الرقم المحوَّل منه:</strong> ${order.senderPhone}</p>` : ''}

          ${
            hasPrice
              ? `
            <div style="margin-top:12px;padding:12px;border-radius:10px;background:#f8fafc;border:1px solid #cbd5e1;">
              <p>سعر الأغراض: <strong>${itemPrice} ₪</strong></p>
              <p>أجرة التوصيل: <strong>${deliveryFee} ₪</strong></p>
              <p style="font-size:1.1rem;color:#0f172a;">الإجمالي المطلوب: <strong>${total} ₪</strong></p>
              <hr style="margin:10px 0;border:none;border-top:1px solid #e2e8f0;" />
              <p>رقم التحويل (Jawwal Pay): <strong id="walletNum-${order.id}">${ADMIN_PHONE}</strong></p>

              <div class="field" style="margin-top:10px;">
                <label for="senderPhone-${order.id}">الرقم الذي حوّلت منه</label>
                <input
                  type="tel"
                  id="senderPhone-${order.id}"
                  value="${order.senderPhone || ''}"
                  placeholder="مثال: 059xxxxxxx"
                />
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
                <button type="button" class="btn-accent" onclick="navigator.clipboard.writeText('${ADMIN_PHONE}');alert('تم نسخ رقم المحفظة: ${ADMIN_PHONE}');">
                  نسخ الرقم 📋
                </button>
                <button type="button" class="btn-main" onclick="confirmTransfer('${order.id}')">
                  تأكيد التحويل ✅
                </button>
                <button type="button" class="btn-ghost" onclick="openWhatsappConfirmation('${order.id}', '${safeName}', ${total})">
                  إشعار واتساب 💬
                </button>
              </div>
            </div>
          `
              : `<p style="margin-top:10px;color:#64748b;">⏳ جاري تسعير طلبك من الإدارة، حدّث البحث بعد لحظات.</p>`
          }
        </div>
      `;
    })
    .join('');
}

if (trackForm) {
  trackForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('searchInput')?.value || '';
    renderTrackResult(q);
  });
}

// 5. لوحة الإدارة (admin.html)
function formatOrderForCourier(order) {
  const total = (Number(order.itemPrice) || 0) + (Number(order.deliveryFee) || 0);
  const payLink = `https://khaledshatat-art.github.io/delefary-fast/pay.html?order=${order.id}`;
  return `وين ما تكون بنوصلك ⚡
طلب #${order.id}
المسار: ${order.route}
الاستلام: ${order.storeName}
الأغراض: ${order.items}
الزبون: ${order.customerName} (${order.phone})
التسليم: ${order.address}
المحوِّل منه: ${order.senderPhone || 'لم يُدخل بعد'}
الإجمالي: ${total} شيكل
الوقت: ${order.eta || 'غير محدد'}
رابط الدفع والتتبع: ${payLink}`;
}

function bindAdminToolbar(container) {
  const refreshBtn = container.querySelector('#refreshOrdersBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => renderAdminOrders());
  }

  const clearAllBtn = container.querySelector('#clearAllOrdersBtn');
  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', async () => {
      const firstConfirm = confirm('تحذير: رح يتم حذف جميع الطلبات من قاعدة البيانات. بدك تكمل؟');
      if (!firstConfirm) return;

      const secondConfirm = confirm('تأكيد أخير: ما في رجعة بعد الحذف. احذف الكل؟');
      if (!secondConfirm) return;

      clearAllBtn.disabled = true;
      clearAllBtn.textContent = 'جاري الحذف...';

      try {
        await clearAllOrdersFromFirebase();
        await renderAdminOrders();
      } catch (err) {
        console.error('فشل حذف كل الطلبات:', err);
        clearAllBtn.disabled = false;
        clearAllBtn.textContent = 'حذف الكل 🧹';
        alert('تعذر حذف الطلبات، تحقق من الاتصال.');
      }
    });
  }
}

async function renderAdminOrders() {
  const container =
    document.getElementById('adminOrdersList') ||
    document.getElementById('ordersContainer') ||
    document.getElementById('adminOrders');

  if (!container) return;

  container.innerHTML = `<p style="text-align:center;padding:20px;">جاري تحميل الطلبات...</p>`;
  const orders = await getOrders();

  const toolbarHtml = `
    <div class="admin-toolbar" id="adminToolbar">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <strong>إجمالي الطلبات: ${orders.length}</strong>
        <button type="button" class="btn-accent" id="refreshOrdersBtn">تحديث الآن 🔄</button>
      </div>
      ${
        orders.length > 0
          ? `<button type="button" class="btn-danger" id="clearAllOrdersBtn">حذف الكل 🧹</button>`
          : ''
      }
    </div>
  `;

  if (orders.length === 0) {
    container.innerHTML = `${toolbarHtml}<div class="empty-state"><p>لا توجد طلبات حالياً.</p></div>`;
    bindAdminToolbar(container);
    return;
  }

  const cardsHtml = orders
    .map(
      (order) => `
      <div class="panel" data-id="${order.id}" style="margin-bottom:16px;">
        <div class="panel-head">
          <div>
            <h3>طلب #${order.id} — ${order.customerName}</h3>
            <p class="panel-sub">${order.createdAt || ''} • ${order.phone}</p>
          </div>
          <span class="pill-badge">${order.status || 'بانتظار التسعير'}</span>
        </div>

        <p><strong>المسار:</strong> ${order.route}</p>
        <p><strong>المحل:</strong> ${order.storeName}</p>
        <p><strong>الأغراض:</strong> ${order.items}</p>
        <p><strong>العنوان:</strong> ${order.address}</p>
        ${order.senderPhone ? `<p><strong>الرقم المحوَّل منه:</strong> ${order.senderPhone}</p>` : ''}

        <div class="two-cols" style="margin-top:12px;">
          <div class="field">
            <label>سعر الأغراض (₪)</label>
            <input type="number" class="admin-item-price" value="${order.itemPrice || ''}" placeholder="0" />
          </div>
          <div class="field">
            <label>أجرة التوصيل (₪)</label>
            <input type="number" class="admin-delivery-fee" value="${order.deliveryFee || ''}" placeholder="0" />
          </div>
        </div>

        <div class="two-cols">
          <div class="field">
            <label>الوقت المتوقع</label>
            <input type="text" class="admin-eta" value="${order.eta || ''}" placeholder="مثال: 35 دقيقة" />
          </div>
          <div class="field">
            <label>حالة الطلب</label>
            <select class="admin-status">
              <option value="بانتظار التسعير" ${order.status === 'بانتظار التسعير' ? 'selected' : ''}>بانتظار التسعير</option>
              <option value="متوفر - بانتظار التحويل" ${order.status === 'متوفر - بانتظار التحويل' ? 'selected' : ''}>متوفر - بانتظار التحويل</option>
              <option value="تم إرسال التحويل - بانتظار التحقق" ${order.status === 'تم إرسال التحويل - بانتظار التحقق' ? 'selected' : ''}>تم إرسال التحويل - بانتظار التحقق</option>
              <option value="تم التحويل - قيد التوصيل" ${order.status === 'تم التحويل - قيد التوصيل' ? 'selected' : ''}>تم التحويل - قيد التوصيل</option>
              <option value="تم التسليم" ${order.status === 'تم التسليم' ? 'selected' : ''}>تم التسليم</option>
              <option value="ملغي / غير متوفر" ${order.status === 'ملغي / غير متوفر' ? 'selected' : ''}>ملغي / غير متوفر</option>
            </select>
          </div>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
          <button type="button" class="btn-main save-order-btn">حفظ التعديلات</button>
          <button type="button" class="btn-accent copy-courier-btn">نسخ للمندوب 📋</button>
          <button type="button" class="btn-danger delete-order-btn">حذف الطلب 🗑️</button>
        </div>
      </div>
    `
    )
    .join('');

  container.innerHTML = toolbarHtml + cardsHtml;
  bindAdminToolbar(container);

  document.querySelectorAll('.save-order-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('.panel');
      const id = card.dataset.id;
      const updates = {
        itemPrice: card.querySelector('.admin-item-price').value,
        deliveryFee: card.querySelector('.admin-delivery-fee').value,
        eta: card.querySelector('.admin-eta').value.trim(),
        status: card.querySelector('.admin-status').value
      };

      btn.disabled = true;
      btn.textContent = 'جاري الحفظ...';

      try {
        await saveOrderToFirebase(id, updates, 'PATCH');
        btn.textContent = 'تم الحفظ ✅';
        setTimeout(() => {
          btn.textContent = 'حفظ التعديلات';
          btn.disabled = false;
        }, 1500);
      } catch (err) {
        btn.textContent = 'حفظ التعديلات';
        btn.disabled = false;
        alert('تعذر حفظ التعديلات، تحقق من الاتصال.');
      }
    });
  });

  document.querySelectorAll('.copy-courier-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.panel');
      const id = card.dataset.id;
      const order = orders.find((o) => String(o.id) === String(id));
      if (order) {
        navigator.clipboard.writeText(formatOrderForCourier(order));
        btn.textContent = 'تم النسخ ✅';
        setTimeout(() => (btn.textContent = 'نسخ للمندوب 📋'), 1500);
      }
    });
  });

  document.querySelectorAll('.delete-order-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('.panel');
      const id = card.dataset.id;
      const ok = confirm(`متأكد بدك تحذف الطلب رقم #${id} نهائياً؟`);
      if (!ok) return;

      btn.disabled = true;
      btn.textContent = 'جاري الحذف...';

      try {
        await deleteOrderFromFirebase(id);
        await renderAdminOrders();
      } catch (err) {
        console.error('فشل حذف الطلب:', err);
        btn.disabled = false;
        btn.textContent = 'حذف الطلب 🗑️';
        alert('تعذر حذف الطلب، تحقق من الاتصال.');
      }
    });
  });
}

// 6. أزرار الفئات + إظهار صندوق المحلات عند الضغط فقط + المساعدة عبر واتساب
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
        drawerTitle.textContent = `محلات ${btn.textContent.trim()}`;
      }

      if (drawerList) {
        drawerList.innerHTML = stores
          .map(
            (s) => `
            <li>
              <button type="button" class="store-item-btn" data-store="${s.value}" data-area="${s.area}">
                <span>${s.label}</span>
                <small>${s.area}</small>
              </button>
            </li>
          `
          )
          .join('');

        drawerList.querySelectorAll('.store-item-btn').forEach((itemBtn) => {
          itemBtn.addEventListener('click', () => {
            const storeValue = itemBtn.dataset.store || '';
            const area = itemBtn.dataset.area || '';

            if (storeNameInput) {
              storeNameInput.value = storeValue;
              storeNameInput.classList.add('input-autofilled');
              setTimeout(() => storeNameInput.classList.remove('input-autofilled'), 1200);
            }

            if (routeSelect && area.includes('دير البلح')) {
              routeSelect.value = 'من دير البلح إلى خانيونس';
            }

            if (itemsInput) {
              itemsInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
              itemsInput.focus();
            }
          });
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

      window.open(`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
    });
  }
}

let adminRefreshTimer = null;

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

  const params = new URLSearchParams(window.location.search);
  const orderFromUrl = params.get('order');
  const searchInput = document.getElementById('searchInput');
  if (orderFromUrl && searchInput && trackResult) {
    searchInput.value = orderFromUrl;
    renderTrackResult(orderFromUrl);
  }

  const hasAdminContainer =
    document.getElementById('adminOrdersList') ||
    document.getElementById('ordersContainer') ||
    document.getElementById('adminOrders');

  if (hasAdminContainer) {
    adminRefreshTimer = setInterval(renderAdminOrders, 30000);
  }
});