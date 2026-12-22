'use strict';

const assert = require('assert');
const { createAppServer } = require('../server');

async function runTests() {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    // 1. Health check
    const health = await fetch(`${base}/api/health`).then((r) => r.json());
    assert.strictEqual(health.status, 'ok', 'Health check should return ok');

    // 2. Catalog filtering
    const ethnic = await fetch(`${base}/api/products?occasion=Ethnic&maxPrice=2000`).then((r) => r.json());
    assert(ethnic.count >= 3, 'Should return Ethnic products under Rs 2000');
    assert(ethnic.products.every((p) => p.occasion === 'Ethnic' && p.price <= 2000));

    // 3. Size & Fit Confidence Advisor
    const fitRes = await fetch(`${base}/api/size-advisor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        heightCm: 175,
        weightKg: 72,
        preferredFit: 'Regular',
        productId: 'top-anouk-kurta-ivory'
      })
    }).then((r) => r.json());
    assert(['S', 'M', 'L', 'XL'].includes(fitRes.recommendedSize), 'Valid recommended size');
    assert(fitRes.confidence >= 70 && fitRes.confidence <= 98, 'Confidence percentage in range');

    // 4. Smart Stylist suggestion
    const stylist = await fetch(`${base}/api/stylist/suggest?occasion=Office`).then((r) => r.json());
    assert(stylist.top && stylist.bottom && stylist.accessory, 'Stylist returns 3-piece outfit');
    assert(stylist.harmony.score >= 80, 'Office look harmony score should be high');

    // 5. Save Outfit & Load by Shareable Code
    const saved = await fetch(`${base}/api/outfits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Hackathon Demo Look',
        occasion: 'Casual',
        topId: 'top-roadster-linen-sage',
        bottomId: 'bot-hm-chinos-charcoal',
        accessoryId: 'acc-nike-court-white'
      })
    }).then((r) => r.json());
    assert(saved.outfit && saved.outfit.shareCode.startsWith('OUTFIT-'), 'Should return share code');

    const loaded = await fetch(`${base}/api/outfits/${saved.outfit.shareCode}`).then((r) => r.json());
    assert.strictEqual(loaded.outfit.name, 'Hackathon Demo Look');

    // Clean up test outfit
    await fetch(`${base}/api/outfits/${saved.outfit.id}`, { method: 'DELETE' });

    // 6. Cart + Checkout + Fit Feedback + Store Insights
    await fetch(`${base}/api/cart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 'top-roadster-linen-sage', size: 'M', qty: 1, confidence: 92 })
    });
    const cart = await fetch(`${base}/api/cart`).then((r) => r.json());
    assert.strictEqual(cart.items.length, 1);

    const orderRes = await fetch(`${base}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerName: 'Test Buyer', shippingCity: 'Lucknow', paymentMethod: 'UPI' })
    }).then((r) => r.json());
    assert(orderRes.order && orderRes.order.id.startsWith('MYN-2026-'));

    const fbRes = await fetch(`${base}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: orderRes.order.id,
        productId: 'top-roadster-linen-sage',
        orderedSize: 'M',
        fitOutcome: 'Perfect Fit',
        willReturn: false,
        notes: 'Fits comfortably.'
      })
    }).then((r) => r.json());
    assert(fbRes.insights && fbRes.insights.kpis.totalFeedback >= 1);

    // 7. Store Insights endpoint
    const insights = await fetch(`${base}/api/insights`).then((r) => r.json());
    assert(insights.topOutfits.length >= 3, 'Top outfits populated');
    assert(insights.sizingIssues.length >= 1, 'Sizing issues populated');

    console.log('ALL 7 FULL-STACK API TESTS PASSED!');
  } finally {
    server.close();
  }
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
