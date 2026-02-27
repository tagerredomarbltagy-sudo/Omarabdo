const productGrid = document.getElementById('productGrid');
const productSelect = document.getElementById('productId');
const orderForm = document.getElementById('orderForm');
const resultBox = document.getElementById('orderResult');

async function loadStats() {
  const res = await fetch('/api/stats');
  const stats = await res.json();
  const statsContainer = document.getElementById('stats');
  statsContainer.innerHTML = `
    <div class="stat-card"><h3>${stats.totalSales}</h3><p>إجمالي المبيعات</p></div>
    <div class="stat-card"><h3>${stats.availableAccounts}</h3><p>حساب متاح</p></div>
    <div class="stat-card"><h3>${stats.securePayments ? '100%' : '—'}</h3><p>حماية وأمان</p></div>
  `;
}

function renderProducts(products) {
  productGrid.innerHTML = '';
  productSelect.innerHTML = '<option value="">اختر الحساب المطلوب</option>';

  products.forEach((p) => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <img src="${p.image}" alt="${p.game}" />
      <h3>${p.title}</h3>
      <p>${p.game} • ${p.platform}</p>
      <p>المستوى: ${p.level} | التصنيف: ${p.rank}</p>
      <p><strong>${p.price}$</strong> - المتاح: ${p.stock}</p>
      <ul>${p.features.map((f) => `<li>${f}</li>`).join('')}</ul>
    `;
    productGrid.appendChild(card);

    const option = document.createElement('option');
    option.value = p.id;
    option.textContent = `${p.game} - ${p.price}$`;
    productSelect.appendChild(option);
  });
}

async function loadProducts() {
  const game = document.getElementById('gameFilter').value.trim();
  const maxPrice = document.getElementById('maxPriceFilter').value;
  const query = new URLSearchParams();

  if (game) query.set('game', game);
  if (maxPrice) query.set('maxPrice', maxPrice);

  const res = await fetch(`/api/products?${query.toString()}`);
  const products = await res.json();
  renderProducts(products);
}

orderForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    productId: document.getElementById('productId').value,
    customerName: document.getElementById('customerName').value,
    customerEmail: document.getElementById('customerEmail').value,
    paymentMethod: document.getElementById('paymentMethod').value
  };

  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (res.ok) {
    resultBox.textContent = `✅ ${data.message}`;
    orderForm.reset();
    loadProducts();
    loadStats();
  } else {
    resultBox.textContent = `❌ ${data.error || 'حدث خطأ أثناء الطلب.'}`;
  }
});

document.getElementById('applyFilters').addEventListener('click', loadProducts);

loadStats();
loadProducts();
