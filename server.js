const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function ensureDb() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  if (!fs.existsSync(DB_PATH)) {
    const seed = {
      products: [
        {
          id: uuidv4(),
          game: 'PUBG Mobile',
          title: 'حساب ببجي أسطوري - RP 16 و 30 سكن نادر',
          price: 129,
          level: 67,
          rank: 'Ace Dominator',
          platform: 'Android / iOS',
          stock: 3,
          image: '/images/pubg.svg',
          features: ['مربوط بطريقة آمنة', 'إمكانية تغيير البيانات', 'تسليم فوري']
        },
        {
          id: uuidv4(),
          game: 'FIFA',
          title: 'Ultimate Team جاهز للمنافسات',
          price: 199,
          level: 52,
          rank: 'Division 1',
          platform: 'PC / PS',
          stock: 2,
          image: '/images/fifa.svg',
          features: ['تشكيلة قوية', 'رصيد عملات مرتفع', 'ضمان استرجاع 48 ساعة']
        },
        {
          id: uuidv4(),
          game: 'eFootball PES',
          title: 'حساب بيس بأفضل الأساطير',
          price: 149,
          level: 41,
          rank: 'Top 500',
          platform: 'Mobile',
          stock: 4,
          image: '/images/pes.svg',
          features: ['تشكيلة أسطورية', 'تقدم كبير بالمواسم', 'دعم فني بعد الشراء']
        }
      ],
      orders: []
    };

    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
  }
}

function readDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

app.get('/api/products', (req, res) => {
  const db = readDb();
  const game = (req.query.game || '').trim().toLowerCase();
  const maxPrice = Number(req.query.maxPrice || 0);

  let products = db.products;

  if (game) {
    products = products.filter((p) => p.game.toLowerCase().includes(game));
  }

  if (!Number.isNaN(maxPrice) && maxPrice > 0) {
    products = products.filter((p) => p.price <= maxPrice);
  }

  res.json(products);
});

app.post('/api/orders', (req, res) => {
  const { productId, customerName, customerEmail, paymentMethod } = req.body;

  if (!productId || !customerName || !customerEmail || !paymentMethod) {
    return res.status(400).json({
      error: 'يرجى تعبئة جميع حقول الطلب.'
    });
  }

  const db = readDb();
  const product = db.products.find((p) => p.id === productId);

  if (!product) {
    return res.status(404).json({ error: 'الحساب غير موجود.' });
  }

  if (product.stock < 1) {
    return res.status(409).json({ error: 'هذا الحساب غير متوفر حالياً.' });
  }

  product.stock -= 1;

  const order = {
    id: uuidv4(),
    productId,
    customerName,
    customerEmail,
    paymentMethod,
    status: 'pending_verification',
    createdAt: new Date().toISOString()
  };

  db.orders.push(order);
  writeDb(db);

  return res.status(201).json({
    message: 'تم إنشاء الطلب بنجاح، سيتم التواصل معك للتسليم الآمن.',
    order
  });
});

app.get('/api/stats', (req, res) => {
  const db = readDb();
  const totalSales = db.orders.length;
  const availableAccounts = db.products.reduce((sum, p) => sum + p.stock, 0);

  res.json({ totalSales, availableAccounts, securePayments: true });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  ensureDb();
  console.log(`Marketplace is running on port ${PORT}`);
});
