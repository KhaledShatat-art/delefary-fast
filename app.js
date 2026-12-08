const FIREBASE_URL = 'https://delefary-fast-default-rtdb.firebaseio.com';
const ADMIN_PHONE = '+970594041828';
const JAWWAL_PAY_WALLET = '0594041828';

async function getOrders() {
  const res = await fetch(`${FIREBASE_URL}/orders.json`);
  const data = await res.json();
  if (!data) return [];
  return Object.keys(data)
    .map((key) => ({ firebaseKey: key, ...data[key] }))
    .reverse();
}

async function createOrder(orderObj) {
  const res = await fetch(`${FIREBASE_URL}/orders.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderObj)
  });
  if (!res.ok) throw new Error('Failed to create order');
}

async function updateOrder(firebaseKey, updates) {
  const res = await fetch(`${FIREBASE_URL}/orders/${firebaseKey}.json`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  if (!res.ok) throw new Error('Failed to update order');
}

function formatOrderForCourier(order) {
  return (
    `ديلفري ع السريع — طلب (#${order.id})\n` +
    `النوع: ${order.orderSize || 'عادي'}\n` +
    `المسار: ${order.route}\n` +
    `المحل: ${order.storeName}\n` +
    `الطلبات: ${order.items}\n` +
    `الزبون: ${order.customerName}\n` +
    `رقم الزبون: ${order.phone}\n` +
    `العنوان: ${order.address}`
  );
}

function getWhatsAppPhone(phone) {
  const cleaned = String(phone || '').replace(/[^\d]/g, '');
  if (cleaned.startsWith('972')) return cleaned;
  if (cleaned.startsWith('970')) return cleaned;
  if (cleaned.startsWith('0')) return `972${cleaned.slice(1)}`;
  return cleaned;
}

// --- منطق صفحة الزبون (index.html) ---
const orderForm = document.getElementById('orderForm');
const smsFallbackBtn = document.getElementById('smsFallbackBtn');

function updateSmsLink() {
  if (!smsFallbackBtn) return;
  const route = document.getElementById('route')?.value || '';
  const storeName = document.getElementById('storeName')?.value || '';
  const items = document.getElementById('items')?.value || '';
  const customerName = document.getElementById('customerName')?.value || '';
  const phone = document.getElementById('phone')?.value || '';
  const address = document.getElementById('address')?.value || '';

  const text = encodeURIComponent(
    `ديلفري ع السريع:\nالمسار: ${route}\nالمحل: ${storeName}\nالطلبات: ${items}\nالاسم: ${customerName}\nالجوال: ${phone}\nالعنوان: ${address}`
  );
  smsFallbackBtn.href = `sms:${ADMIN_PHONE}?body=${text}`;
}

if (orderForm) {
  ['route', 'storeName', 'items', 'customerName', 'phone', 'address'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateSmsLink);
  });
  updateSmsLink();

  orderForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = orderForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'جاري إرسال الطلب...';

    const newOrder = {
      id: String(Math.floor(1000 + Math.random() * 9000)),
      route: document.getElementById('route').value,
      storeName: document.getElementById('storeName').value.trim(),
      items: document.getElementById('items').value.trim(),
      customerName: document.getElementById('customerName').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      address: document.getElementById('address').value.trim(),
      orderSize: 'عادي',
      status: 'قيد المراجعة',
      itemsPrice: '',
      deliveryFee: '',
      estimatedTime: '',
      paymentStatus: 'بانتظار التسعير'
    };

    try {
      await createOrder(newOrder);
      document.getElementById('orderCreatedMsg').innerHTML = `
        <div class="success-box" style="text-align: center;">
          <img src="delevary.gpg.webp" alt="ديلفري ع السريع" class="success-logo" />
          <strong>✅ تم استلام طلبك في ديلفري ع السريع!</strong><br />
          رقم الطلب: <strong>#${newOrder.id}</strong><br />
          ابحث برقم الطلب أو رقم جوالك في قسم <strong>تتبع طلبك والتحويل</strong> لمتابعة الرد.
        </div>
      `;
      orderForm.reset();
      updateSmsLink();
    } catch (err) {
      alert('تعذر إرسال الطلب الآن، يمكنك استخدام زر إرسال SMS بالأسفل.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
}

// البحث والتتبع والتحويل السريع
const trackForm = document.getElementById('trackForm');
const trackResult = document.getElementById('trackResult');

function renderTrackCard(order) {
  if (!order || !trackResult) return;

  const itemsNum = Number(order.itemsPrice) || 0;
  const feeNum = Number(order.deliveryFee) || 0;
  const total = itemsNum + feeNum;
  const isLargeOrSpecial = order.orderSize === 'كبير أو خاص';

  const confirmText = encodeURIComponent(
    `مرحباً ديلفري ع السريع، تم التحويل للطلب #${order.id} (${order.customerName}) بمبلغ ${total > 0 ? total + ' شيكل' : 'المتفق عليه'}.`
  );
  const waConfirmUrl = `https://wa.me/${getWhatsAppPhone(ADMIN_PHONE)}?text=${confirmText}`;
  const smsConfirmUrl = `sms:${ADMIN_PHONE}?body=${confirmText}`;

  let pricingHtml = `
    <div class="alert-box">
      حالة الطلب الحالية: <strong>${order.status}</strong>.<br />
      نراجع توفر الأغراض وسنحدد التكلفة والوقت المتوقع قريباً (لا تحوّل أي مبلغ قبل تأكيد التوفر).
    </div>
  `;

  if (order.status !== 'قيد المراجعة') {
    pricingHtml = `
      <hr style="margin: 12px 0; border: none; border-top: 1px solid #e2e8f0;" />
      <p><strong>تصنيف الطلب:</strong> ${order.orderSize || 'عادي'}</p>
      <p><strong>سعر الأغراض:</strong> ${order.itemsPrice || '—'} شيكل</p>
      <p><strong>أجرة التوصيل:</strong> ${order.deliveryFee || '—'} شيكل</p>
      <p><strong>الوقت المتوقع للوصول:</strong> ${order.estimatedTime || '—'}</p>

      ${
        isLargeOrSpecial
          ? `<div class="alert-box">
              <strong>⚠️ تنبيه للطلبات الكبيرة أو الخاصة:</strong> هذا الطلب يتطلب <strong>تأكيد التحويل مسبقاً</strong> قبل بدء الشراء أو تحرك المندوب.
            </div>`
          : ''
      }

      <div class="total-banner">
        <span>المجموع المطلوب تحويله:</span>
        <strong>${total > 0 ? total + ' شيكل' : 'بانتظار التسعير'}</strong>
      </div>

      <div class="alert-box">
        <strong>💳 التحويل عبر محفظة جوال بي (Jawwal Pay)</strong><br />
        رقم المحفظة: <strong style="font-size: 1.1rem;">${JAWWAL_PAY_WALLET}</strong><br />
        حالة التحويل: <strong>${order.paymentStatus}</strong><br />
        <button type="button" id="copyWalletBtn" class="btn-copy">📋 نسخ رقم المحفظة</button>
      </div>

      <a href="${waConfirmUrl}" target="_blank" rel="noopener" class="btn-whatsapp">
        ✅ أرسلت التحويل؟ أكد عبر واتساب بضغطة وحدة
      </a>
      <a href="${smsConfirmUrl}" class="btn-secondary">
        📶 أو أكد عبر رسالة SMS جاهزة
      </a>
    `;
  }

  trackResult.innerHTML = `
    <div class="card">
      <div class="card-header-row">
        <strong>طلب #${order.id} — ${order.customerName}</strong>
        <span class="badge">${order.status}</span>
      </div>
      <p><strong>المسار:</strong> ${order.route}</p>
      <p><strong>المحل:</strong> ${order.storeName}</p>
      <p><strong>الطلبات:</strong> ${order.items}</p>
      <p><strong>العنوان:</strong> ${order.address}</p>
      ${pricingHtml}
    </div>
  `;

  const copyWalletBtn = document.getElementById('copyWalletBtn');
  if (copyWalletBtn) {
    copyWalletBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(JAWWAL_PAY_WALLET);
      copyWalletBtn.textContent = '✅ تم نسخ رقم المحفظة!';
      setTimeout(() => {
        copyWalletBtn.textContent = '📋 نسخ رقم المحفظة';
      }, 2000);
    });
  }
}

if (trackForm) {
  trackForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const query = document.getElementById('searchInput').value.trim();
    trackResult.innerHTML = `<div class="empty-state"><p>جاري البحث عن الطلب...</p></div>`;

    try {
      const orders = await getOrders();
      const match = orders.find((o) => o.id === query || o.phone === query);
      if (!match) {
        trackResult.innerHTML = `
          <div class="alert-box" style="background-color: #fef2f2; border-color: #ef4444; color: #991b1b;">
            لم يتم العثور على طلب بهذا الرقم. تأكد من الرقم وحاول مرة أخرى.
          </div>
        `;
        return;
      }
      renderTrackCard(match);
    } catch (err) {
      trackResult.innerHTML = `<div class="alert-box">تعذر الاتصال بالشبكة، حاول مرة أخرى.</div>`;
    }
  });
}

// --- منطق لوحة الإدارة (admin.html) ---
const adminOrdersContainer = document.getElementById('adminOrders');

async function renderAdminOrders() {
  if (!adminOrdersContainer) return;
  adminOrdersContainer.innerHTML = `<div class="panel"><p>جاري تحميل الطلبات...</p></div>`;

  try {
    const orders = await getOrders();
    if (orders.length === 0) {
      adminOrdersContainer.innerHTML = `
        <div class="panel">لا توجد طلبات حتى الآن. أرسل طلباً من الصفحة الرئيسية لتجربته هنا.</div>
      `;
      return;
    }

    adminOrdersContainer.innerHTML = orders
      .map(
        (order) => `
        <div class="panel" data-key="${order.firebaseKey}" data-id="${order.id}">
          <div class="card-header-row">
            <strong>طلب #${order.id} — ${order.customerName} (${order.phone})</strong>
            <span class="badge">${order.status}</span>
          </div>
          <p><strong>المسار:</strong> ${order.route} | <strong>العنوان:</strong> ${order.address}</p>
          <p><strong>المحل:</strong> ${order.storeName}</p>
          <p><strong>الطلبات:</strong> ${order.items}</p>

          <div class="alert-box" style="margin-bottom: 12px;">
            <strong>حالة التحويل:</strong> ${order.paymentStatus} |
            <strong>النوع:</strong> ${order.orderSize || 'عادي'}
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label>تصنيف الطلب</label>
              <select class="adm-size">
                <option value="عادي" ${(order.orderSize || 'عادي') === 'عادي' ? 'selected' : ''}>عادي</option>
                <option value="كبير أو خاص" ${order.orderSize === 'كبير أو خاص' ? 'selected' : ''}>كبير أو خاص (تحويل مسبق إلزامي)</option>
              </select>
            </div>
            <div class="form-group">
              <label>الوقت المتوقع</label>
              <input type="text" class="adm-time" placeholder="مثال: 40 دقيقة" value="${order.estimatedTime || ''}" />
            </div>
            <div class="form-group">
              <label>سعر الأغراض (شيكل)</label>
              <input type="number" class="adm-items-price" value="${order.itemsPrice || ''}" />
            </div>
            <div class="form-group">
              <label>أجرة التوصيل (شيكل)</label>
              <input type="number" class="adm-delivery-fee" value="${order.deliveryFee || ''}" />
            </div>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label>حالة الطلب</label>
              <select class="adm-status">
                <option value="قيد المراجعة" ${order.status === 'قيد المراجعة' ? 'selected' : ''}>قيد المراجعة</option>
                <option value="متوفر - بانتظار التحويل" ${order.status === 'متوفر - بانتظار التحويل' ? 'selected' : ''}>متوفر - بانتظار التحويل</option>
                <option value="غير متوفر" ${order.status === 'غير متوفر' ? 'selected' : ''}>غير متوفر</option>
                <option value="تم التحويل وجاري التنفيذ" ${order.status === 'تم التحويل وجاري التنفيذ' ? 'selected' : ''}>تم التحويل وجاري التنفيذ</option>
                <option value="في الطريق مع المندوب" ${order.status === 'في الطريق مع المندوب' ? 'selected' : ''}>في الطريق مع المندوب</option>
                <option value="تم التسليم" ${order.status === 'تم التسليم' ? 'selected' : ''}>تم التسليم</option>
              </select>
            </div>
            <div class="form-group">
              <label>حالة التحويل</label>
              <select class="adm-pay-status">
                <option value="بانتظار التسعير" ${order.paymentStatus === 'بانتظار التسعير' ? 'selected' : ''}>بانتظار التسعير</option>
                <option value="بانتظار التحويل" ${order.paymentStatus === 'بانتظار التحويل' ? 'selected' : ''}>بانتظار التحويل</option>
                <option value="تم التحويل ✅" ${order.paymentStatus === 'تم التحويل ✅' ? 'selected' : ''}>تم التحويل ✅</option>
              </select>
            </div>
          </div>

          <div class="grid-2">
            <button type="button" class="btn-main save-order-btn">حفظ التعديلات</button>
            <button type="button" class="btn-dark copy-courier-btn">نسخ رسالة المندوب</button>
          </div>
        </div>
      `
      )
      .join('');

    document.querySelectorAll('.save-order-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const card = btn.closest('.panel');
        const key = card.dataset.key;
        btn.disabled = true;
        btn.textContent = 'جاري الحفظ...';

        try {
          await updateOrder(key, {
            orderSize: card.querySelector('.adm-size').value,
            estimatedTime: card.querySelector('.adm-time').value,
            itemsPrice: card.querySelector('.adm-items-price').value,
            deliveryFee: card.querySelector('.adm-delivery-fee').value,
            status: card.querySelector('.adm-status').value,
            paymentStatus: card.querySelector('.adm-pay-status').value
          });
          await renderAdminOrders();
          alert('تم حفظ تحديثات الطلب بنجاح.');
        } catch (err) {
          btn.disabled = false;
          btn.textContent = 'حفظ التعديلات';
          alert('تعذر حفظ التعديلات، تحقق من الاتصال.');
        }
      });
    });

    document.querySelectorAll('.copy-courier-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.panel');
        const id = card.dataset.id;
        const order = orders.find((o) => o.id === id);
        if (order) {
          navigator.clipboard.writeText(formatOrderForCourier(order));
          alert('تم نسخ نص الطلب للمندوب.');
        }
      });
    });
  } catch (err) {
    adminOrdersContainer.innerHTML = `<div class="panel">تعذر تحميل الطلبات، تحقق من رابط Firebase.</div>`;
  }
}

renderAdminOrders();