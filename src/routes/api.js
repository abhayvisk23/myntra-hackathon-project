'use strict';

const crypto = require('crypto');
const { PRODUCTS } = require('../data/catalog');
const { readDB, writeDB } = require('../db/database');
const { calculateSizeRecommendation } = require('../services/fitAdvisor');
const { evaluateOutfitHarmony, suggestCompleteLook } = require('../services/stylistEngine');

function sendJSON(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function findProduct(id) {
  return PRODUCTS.find((p) => p.id === id) || null;
}

function enrichOutfit(outfit) {
  const top = findProduct(outfit.topId);
  const bottom = findProduct(outfit.bottomId);
  const accessory = findProduct(outfit.accessoryId);
  const totalPrice = (top ? top.price : 0) + (bottom ? bottom.price : 0) + (accessory ? accessory.price : 0);
  const harmony = evaluateOutfitHarmony(top, bottom, accessory);
  return {
    ...outfit,
    top,
    bottom,
    accessory,
    totalPrice,
    harmonyScore: harmony.score,
    harmonyLabel: harmony.label,
    harmonyTips: harmony.tips
  };
}

function computeInsights(db) {
  const totalOrders = db.orders.length;
  const totalSavedOutfits = db.outfits.length;
  const totalFeedback = db.feedback.length;
  const perfectFits = db.feedback.filter((f) => f.fitOutcome === 'Perfect Fit').length;
  const returnRequests = db.feedback.filter((f) => f.willReturn).length;

  const fitMatchRate = totalFeedback > 0 ? Math.round((perfectFits / totalFeedback) * 100) : 0;
  const returnRate = totalFeedback > 0 ? Math.round((returnRequests / totalFeedback) * 100) : 0;

  // Most-saved outfits leaderboard
  const topOutfits = [...db.outfits]
    .sort((a, b) => (b.savesCount || 1) - (a.savesCount || 1))
    .slice(0, 5)
    .map(enrichOutfit);

  // Top sizing issues breakdown
  const issueMap = {};
  const brandAlerts = {};

  for (const fb of db.feedback) {
    if (fb.fitOutcome !== 'Perfect Fit') {
      const key = fb.fitOutcome;
      issueMap[key] = (issueMap[key] || 0) + 1;

      const brandKey = `${fb.brand} — ${fb.productName}`;
      if (!brandAlerts[brandKey]) {
        brandAlerts[brandKey] = {
          brand: fb.brand,
          productName: fb.productName,
          productId: fb.productId,
          issueCounts: {},
          totalFlags: 0
        };
      }
      brandAlerts[brandKey].issueCounts[key] = (brandAlerts[brandKey].issueCounts[key] || 0) + 1;
      brandAlerts[brandKey].totalFlags += 1;
    }
  }

  const totalIssues = Object.values(issueMap).reduce((sum, n) => sum + n, 0);
  const sizingIssues = Object.entries(issueMap)
    .map(([issue, count]) => ({
      issue,
      count,
      sharePct: totalIssues > 0 ? Math.round((count / totalIssues) * 100) : 0
    }))
    .sort((a, b) => b.count - a.count);

  const calibrationAlerts = Object.values(brandAlerts)
    .map((entry) => {
      const topIssue = Object.entries(entry.issueCounts).sort((a, b) => b[1] - a[1])[0][0];
      let action = 'Review product fit description';
      if (topIssue === 'Too Tight') action = 'Add +1 size-up nudge on PDP size advisor';
      if (topIssue === 'Too Loose') action = 'Flag relaxed ease & suggest sizing down for slim preference';
      if (topIssue === 'Length Issue') action = 'Display model height & inseam cm prominently';
      return {
        brand: entry.brand,
        productName: entry.productName,
        productId: entry.productId,
        dominantIssue: topIssue,
        reports: entry.totalFlags,
        recommendedAction: action
      };
    })
    .sort((a, b) => b.reports - a.reports);

  return {
    kpis: {
      totalOrders,
      totalSavedOutfits,
      totalFeedback,
      fitMatchRate,
      returnRate
    },
    topOutfits,
    sizingIssues,
    calibrationAlerts,
    recentFeedback: [...db.feedback].reverse().slice(0, 6)
  };
}

async function handleApiRequest(req, res, parsedUrl) {
  const { pathname, searchParams } = parsedUrl;
  const method = req.method.toUpperCase();

  try {
    // Health check
    if (method === 'GET' && pathname === '/api/health') {
      return sendJSON(res, 200, { status: 'ok', service: 'myntra-smart-outfit-studio', timestamp: new Date().toISOString() });
    }

    // GET /api/products (with smart filters)
    if (method === 'GET' && pathname === '/api/products') {
      const category = searchParams.get('category');
      const occasion = searchParams.get('occasion');
      const size = searchParams.get('size');
      const minPrice = Number(searchParams.get('minPrice') || 0);
      const maxPrice = Number(searchParams.get('maxPrice') || 999999);
      const q = (searchParams.get('q') || '').trim().toLowerCase();
      const sort = searchParams.get('sort') || 'featured';

      let filtered = PRODUCTS.filter((p) => {
        if (category && category !== 'All' && p.category !== category) return false;
        if (occasion && occasion !== 'All' && p.occasion !== occasion) return false;
        if (size && size !== 'All' && !p.sizes.includes(size)) return false;
        if (p.price < minPrice || p.price > maxPrice) return false;
        if (q) {
          const haystack = `${p.brand} ${p.name} ${p.category} ${p.subCategory} ${p.occasion} ${p.color} ${p.fabric}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      });

      if (sort === 'price_asc') filtered.sort((a, b) => a.price - b.price);
      else if (sort === 'price_desc') filtered.sort((a, b) => b.price - a.price);
      else if (sort === 'rating') filtered.sort((a, b) => b.rating - a.rating);
      else if (sort === 'discount') {
        filtered.sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp);
      }

      return sendJSON(res, 200, { count: filtered.length, products: filtered });
    }

    // GET /api/products/:id
    const prodMatch = pathname.match(/^\/api\/products\/([^/]+)$/);
    if (method === 'GET' && prodMatch) {
      const product = findProduct(decodeURIComponent(prodMatch[1]));
      if (!product) return sendJSON(res, 404, { error: 'Product not found' });
      return sendJSON(res, 200, { product });
    }

    // POST /api/size-advisor
    if (method === 'POST' && pathname === '/api/size-advisor') {
      const body = await parseBody(req);
      const product = body.productId ? findProduct(body.productId) : null;
      const result = calculateSizeRecommendation({
        heightCm: body.heightCm,
        weightKg: body.weightKg,
        preferredFit: body.preferredFit,
        product
      });
      if (result.error) return sendJSON(res, 400, result);
      return sendJSON(res, 200, result);
    }

    // GET /api/stylist/suggest
    if (method === 'GET' && pathname === '/api/stylist/suggest') {
      const occasion = searchParams.get('occasion') || null;
      const topId = searchParams.get('topId') || null;
      const maxBudget = searchParams.get('maxBudget') || null;
      const suggestion = suggestCompleteLook(PRODUCTS, { occasion, topId, maxBudget });
      return sendJSON(res, 200, suggestion);
    }

    // POST /api/stylist/evaluate
    if (method === 'POST' && pathname === '/api/stylist/evaluate') {
      const body = await parseBody(req);
      const top = body.topId ? findProduct(body.topId) : null;
      const bottom = body.bottomId ? findProduct(body.bottomId) : null;
      const accessory = body.accessoryId ? findProduct(body.accessoryId) : null;
      const harmony = evaluateOutfitHarmony(top, bottom, accessory);
      const totalPrice = (top ? top.price : 0) + (bottom ? bottom.price : 0) + (accessory ? accessory.price : 0);
      return sendJSON(res, 200, { harmony, totalPrice });
    }

    // GET /api/outfits
    if (method === 'GET' && pathname === '/api/outfits') {
      const db = readDB();
      const outfits = [...db.outfits].reverse().map(enrichOutfit);
      return sendJSON(res, 200, { outfits });
    }

    // GET /api/outfits/:shareCode
    const outfitCodeMatch = pathname.match(/^\/api\/outfits\/([^/]+)$/);
    if (method === 'GET' && outfitCodeMatch) {
      const code = decodeURIComponent(outfitCodeMatch[1]);
      const db = readDB();
      const found = db.outfits.find((o) => o.shareCode.toLowerCase() === code.toLowerCase() || o.id === code);
      if (!found) return sendJSON(res, 404, { error: 'Shared outfit not found' });
      return sendJSON(res, 200, { outfit: enrichOutfit(found) });
    }

    // POST /api/outfits (save outfit & generate shareable link code)
    if (method === 'POST' && pathname === '/api/outfits') {
      const body = await parseBody(req);
      if (!body.topId && !body.bottomId && !body.accessoryId) {
        return sendJSON(res, 400, { error: 'Select at least one garment before saving an outfit.' });
      }
      const top = body.topId ? findProduct(body.topId) : null;
      const bottom = body.bottomId ? findProduct(body.bottomId) : null;
      const accessory = body.accessoryId ? findProduct(body.accessoryId) : null;
      const harmony = evaluateOutfitHarmony(top, bottom, accessory);
      const totalPrice = (top ? top.price : 0) + (bottom ? bottom.price : 0) + (accessory ? accessory.price : 0);

      const shareCode = 'OUTFIT-' + crypto.randomBytes(3).toString('hex').toUpperCase();
      const newOutfit = {
        id: 'outfit-' + Date.now(),
        shareCode,
        name: (body.name || 'My Custom Look').trim().slice(0, 60),
        occasion: body.occasion || (top && top.occasion) || (bottom && bottom.occasion) || 'Casual',
        createdBy: (body.createdBy || 'You').trim().slice(0, 32),
        topId: top ? top.id : null,
        bottomId: bottom ? bottom.id : null,
        accessoryId: accessory ? accessory.id : null,
        totalPrice,
        harmonyScore: harmony.score,
        savesCount: 1,
        createdAt: new Date().toISOString()
      };

      const db = readDB();
      db.outfits.push(newOutfit);
      writeDB(db);
      return sendJSON(res, 201, { outfit: enrichOutfit(newOutfit) });
    }

    // POST /api/outfits/:id/like (increment saves count)
    const outfitLikeMatch = pathname.match(/^\/api\/outfits\/([^/]+)\/save$/);
    if (method === 'POST' && outfitLikeMatch) {
      const id = decodeURIComponent(outfitLikeMatch[1]);
      const db = readDB();
      const target = db.outfits.find((o) => o.id === id || o.shareCode === id);
      if (!target) return sendJSON(res, 404, { error: 'Outfit not found' });
      target.savesCount = (target.savesCount || 1) + 1;
      writeDB(db);
      return sendJSON(res, 200, { outfit: enrichOutfit(target) });
    }

    // DELETE /api/outfits/:id
    if (method === 'DELETE' && outfitCodeMatch) {
      const id = decodeURIComponent(outfitCodeMatch[1]);
      const db = readDB();
      const before = db.outfits.length;
      db.outfits = db.outfits.filter((o) => o.id !== id && o.shareCode !== id);
      if (db.outfits.length === before) return sendJSON(res, 404, { error: 'Outfit not found' });
      writeDB(db);
      return sendJSON(res, 200, { deleted: true });
    }

    // GET /api/cart
    if (method === 'GET' && pathname === '/api/cart') {
      const db = readDB();
      const items = db.cart.map((item) => ({
        ...item,
        product: findProduct(item.productId)
      })).filter((i) => i.product);
      const subtotal = items.reduce((sum, i) => sum + i.product.price * i.qty, 0);
      const mrpTotal = items.reduce((sum, i) => sum + i.product.mrp * i.qty, 0);
      const bundleDiscount = items.length >= 3 ? Math.round(subtotal * 0.08) : 0;
      return sendJSON(res, 200, {
        items,
        summary: {
          itemCount: items.reduce((sum, i) => sum + i.qty, 0),
          mrpTotal,
          subtotal,
          bundleDiscount,
          total: Math.max(0, subtotal - bundleDiscount)
        }
      });
    }

    // POST /api/cart
    if (method === 'POST' && pathname === '/api/cart') {
      const body = await parseBody(req);
      const incoming = Array.isArray(body.items) ? body.items : [body];
      const db = readDB();

      for (const entry of incoming) {
        const product = findProduct(entry.productId);
        if (!product) continue;
        const size = entry.size && product.sizes.includes(entry.size) ? entry.size : product.sizes[0];
        const qty = Math.max(1, Math.min(5, Number(entry.qty || 1)));
        const existing = db.cart.find((c) => c.productId === product.id && c.size === size);
        if (existing) {
          existing.qty = Math.min(5, existing.qty + qty);
          if (entry.confidence) existing.confidence = entry.confidence;
          if (entry.recommendedSize) existing.recommendedSize = entry.recommendedSize;
        } else {
          db.cart.push({
            id: 'cart-' + Date.now() + '-' + crypto.randomBytes(2).toString('hex'),
            productId: product.id,
            size,
            qty,
            recommendedSize: entry.recommendedSize || size,
            confidence: entry.confidence || null
          });
        }
      }

      writeDB(db);
      return sendJSON(res, 201, { ok: true, count: db.cart.reduce((s, i) => s + i.qty, 0) });
    }

    // PATCH /api/cart/:itemId
    const cartItemMatch = pathname.match(/^\/api\/cart\/([^/]+)$/);
    if (method === 'PATCH' && cartItemMatch) {
      const itemId = decodeURIComponent(cartItemMatch[1]);
      const body = await parseBody(req);
      const db = readDB();
      const target = db.cart.find((c) => c.id === itemId);
      if (!target) return sendJSON(res, 404, { error: 'Cart item not found' });
      if (body.qty !== undefined) {
        const q = Number(body.qty);
        if (q <= 0) {
          db.cart = db.cart.filter((c) => c.id !== itemId);
        } else {
          target.qty = Math.min(5, q);
        }
      }
      if (body.size) target.size = body.size;
      writeDB(db);
      return sendJSON(res, 200, { ok: true });
    }

    // DELETE /api/cart/:itemId
    if (method === 'DELETE' && cartItemMatch) {
      const itemId = decodeURIComponent(cartItemMatch[1]);
      const db = readDB();
      db.cart = db.cart.filter((c) => c.id !== itemId);
      writeDB(db);
      return sendJSON(res, 200, { ok: true });
    }

    // GET /api/orders
    if (method === 'GET' && pathname === '/api/orders') {
      const db = readDB();
      return sendJSON(res, 200, { orders: [...db.orders].reverse() });
    }

    // POST /api/orders (mock checkout)
    if (method === 'POST' && pathname === '/api/orders') {
      const body = await parseBody(req);
      const db = readDB();
      if (!db.cart.length) {
        return sendJSON(res, 400, { error: 'Your shopping bag is empty.' });
      }

      const orderItems = db.cart
        .map((c) => {
          const p = findProduct(c.productId);
          if (!p) return null;
          return {
            productId: p.id,
            brand: p.brand,
            name: p.name,
            size: c.size,
            recommendedSize: c.recommendedSize || c.size,
            confidence: c.confidence || 90,
            price: p.price,
            qty: c.qty
          };
        })
        .filter(Boolean);

      const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
      const discount = orderItems.length >= 3 ? Math.round(subtotal * 0.08) : 0;

      const order = {
        id: 'MYN-2026-' + Math.floor(1000 + Math.random() * 9000),
        customerName: (body.customerName || 'Guest Shopper').trim().slice(0, 50),
        shippingCity: (body.shippingCity || 'Bengaluru').trim().slice(0, 50),
        paymentMethod: body.paymentMethod || 'UPI',
        items: orderItems,
        subtotal,
        discount,
        total: Math.max(0, subtotal - discount),
        status: 'Confirmed',
        createdAt: new Date().toISOString()
      };

      db.orders.push(order);
      db.cart = [];
      writeDB(db);
      return sendJSON(res, 201, { order });
    }

    // POST /api/feedback (fit feedback & return reason loop)
    if (method === 'POST' && pathname === '/api/feedback') {
      const body = await parseBody(req);
      const product = findProduct(body.productId);
      if (!product) {
        return sendJSON(res, 400, { error: 'Please select a valid product for fit feedback.' });
      }

      const allowedOutcomes = ['Perfect Fit', 'Too Tight', 'Too Loose', 'Length Issue', 'Look / Fabric Mismatch'];
      const fitOutcome = allowedOutcomes.includes(body.fitOutcome) ? body.fitOutcome : 'Perfect Fit';

      const entry = {
        id: 'fb-' + Date.now(),
        orderId: body.orderId || 'DIRECT-FEEDBACK',
        productId: product.id,
        brand: product.brand,
        productName: product.name,
        orderedSize: body.orderedSize || 'M',
        fitOutcome,
        returnReason: body.willReturn ? (body.returnReason || fitOutcome) : 'None',
        willReturn: Boolean(body.willReturn),
        notes: (body.notes || '').trim().slice(0, 240),
        createdAt: new Date().toISOString()
      };

      const db = readDB();
      db.feedback.push(entry);
      writeDB(db);
      return sendJSON(res, 201, { feedback: entry, insights: computeInsights(db) });
    }

    // GET /api/insights
    if (method === 'GET' && pathname === '/api/insights') {
      const db = readDB();
      return sendJSON(res, 200, computeInsights(db));
    }

    return sendJSON(res, 404, { error: `Unknown API endpoint: ${method} ${pathname}` });
  } catch (err) {
    return sendJSON(res, 500, { error: err.message || 'Internal server error' });
  }
}

module.exports = { handleApiRequest };
