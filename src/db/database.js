'use strict';

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '..', 'data', 'store.json');

function createSeedData() {
  return {
    outfits: [
      {
        id: 'outfit-seed-1',
        shareCode: 'OUTFIT-SAGE26',
        name: 'Sunday Brunch Linen Edit',
        occasion: 'Casual',
        createdBy: 'Aarav M.',
        topId: 'top-roadster-linen-sage',
        bottomId: 'bot-hm-chinos-charcoal',
        accessoryId: 'acc-nike-court-white',
        totalPrice: 7093,
        harmonyScore: 94,
        savesCount: 28,
        createdAt: '2026-12-18T10:15:00.000Z'
      },
      {
        id: 'outfit-seed-2',
        shareCode: 'OUTFIT-FEST26',
        name: 'Sangeet & Festive Ivory Set',
        occasion: 'Ethnic',
        createdBy: 'Meera K.',
        topId: 'top-anouk-kurta-ivory',
        bottomId: 'bot-fabindia-churidar-cream',
        accessoryId: 'acc-mochi-juttis-bronze',
        totalPrice: 4779,
        harmonyScore: 96,
        savesCount: 34,
        createdAt: '2026-12-19T14:30:00.000Z'
      },
      {
        id: 'outfit-seed-3',
        shareCode: 'OUTFIT-DESK26',
        name: 'Client Pitch Smart Formals',
        occasion: 'Office',
        createdBy: 'Rohan S.',
        topId: 'top-louisphilippe-oxford-sky',
        bottomId: 'bot-vanheusen-formal-navy',
        accessoryId: 'acc-clarks-loafer-tan',
        totalPrice: 7697,
        harmonyScore: 95,
        savesCount: 22,
        createdAt: '2026-12-20T09:05:00.000Z'
      },
      {
        id: 'outfit-seed-4',
        shareCode: 'OUTFIT-NOIR26',
        name: 'After-Hours Monochrome Party',
        occasion: 'Party',
        createdBy: 'Ananya D.',
        topId: 'top-rarerabbit-satin-noir',
        bottomId: 'bot-mango-pleated-noir',
        accessoryId: 'acc-aldo-chelsea-noir',
        totalPrice: 10388,
        harmonyScore: 92,
        savesCount: 19,
        createdAt: '2026-12-21T18:20:00.000Z'
      }
    ],
    cart: [],
    orders: [
      {
        id: 'MYN-2026-8412',
        customerName: 'Demo Shopper',
        shippingCity: 'Bengaluru',
        paymentMethod: 'UPI',
        items: [
          {
            productId: 'top-anouk-kurta-ivory',
            brand: 'Anouk',
            name: 'Chikankari Woven Straight Kurta',
            size: 'M',
            recommendedSize: 'L',
            confidence: 88,
            price: 1699,
            qty: 1
          },
          {
            productId: 'bot-hm-chinos-charcoal',
            brand: 'H&M',
            name: 'Tapered Stretch Twill Chinos',
            size: 'M',
            recommendedSize: 'M',
            confidence: 93,
            price: 1499,
            qty: 1
          }
        ],
        subtotal: 3198,
        discount: 200,
        total: 2998,
        status: 'Delivered',
        createdAt: '2026-12-20T11:20:00.000Z'
      }
    ],
    feedback: [
      {
        id: 'fb-1',
        orderId: 'MYN-2026-8412',
        productId: 'top-anouk-kurta-ivory',
        brand: 'Anouk',
        productName: 'Chikankari Woven Straight Kurta',
        orderedSize: 'M',
        fitOutcome: 'Too Tight',
        returnReason: 'Shoulder / Chest Tight',
        willReturn: true,
        notes: 'Should have followed the L recommendation — narrow across shoulders.',
        createdAt: '2026-12-20T16:10:00.000Z'
      },
      {
        id: 'fb-2',
        orderId: 'MYN-2026-8412',
        productId: 'bot-hm-chinos-charcoal',
        brand: 'H&M',
        productName: 'Tapered Stretch Twill Chinos',
        orderedSize: 'M',
        fitOutcome: 'Perfect Fit',
        returnReason: 'None',
        willReturn: false,
        notes: 'Spot on waist and ankle length.',
        createdAt: '2026-12-20T16:15:00.000Z'
      },
      {
        id: 'fb-3',
        orderId: 'MYN-2026-8390',
        productId: 'top-rarerabbit-satin-noir',
        brand: 'Rare Rabbit',
        productName: 'Midnight Textured Party Overshirt',
        orderedSize: 'M',
        fitOutcome: 'Too Tight',
        returnReason: 'Slim Taper Too Snug',
        willReturn: true,
        notes: 'Slim fit runs smaller than standard M.',
        createdAt: '2026-12-19T19:00:00.000Z'
      },
      {
        id: 'fb-4',
        orderId: 'MYN-2026-8374',
        productId: 'top-wrogn-knit-polo',
        brand: 'WROGN',
        productName: 'Waffle Knit Zip-Collar Polo',
        orderedSize: 'L',
        fitOutcome: 'Too Loose',
        returnReason: 'Sleeves / Torso Loose',
        willReturn: true,
        notes: 'Relaxed knit stretches more than expected.',
        createdAt: '2026-12-18T14:40:00.000Z'
      },
      {
        id: 'fb-5',
        orderId: 'MYN-2026-8351',
        productId: 'bot-levis-512-indigo',
        brand: "Levi's",
        productName: '512 Slim Tapered Clean Indigo Jeans',
        orderedSize: 'M',
        fitOutcome: 'Length Issue',
        returnReason: 'Inseam Too Long',
        willReturn: false,
        notes: 'Great waist fit, needed slight hemming.',
        createdAt: '2026-12-17T12:10:00.000Z'
      },
      {
        id: 'fb-6',
        orderId: 'MYN-2026-8320',
        productId: 'top-louisphilippe-oxford-sky',
        brand: 'Louis Philippe',
        productName: 'Wrinkle-Free Formal Oxford Shirt',
        orderedSize: 'L',
        fitOutcome: 'Perfect Fit',
        returnReason: 'None',
        willReturn: false,
        notes: 'Crisp office fit right out of the box.',
        createdAt: '2026-12-16T10:00:00.000Z'
      }
    ]
  };
}

function ensureStore() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

function readDB() {
  return ensureStore();
}

function writeDB(data) {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
  return data;
}

module.exports = { readDB, writeDB, DB_PATH };
