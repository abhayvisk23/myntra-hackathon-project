// Clean REST API client for Myntra Smart Outfit Studio

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getProducts(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'All') {
        qs.set(k, String(v));
      }
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/api/products${suffix}`);
  },

  calculateSize(payload) {
    return request('/api/size-advisor', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  suggestLook(params = {}) {
    const qs = new URLSearchParams();
    if (params.occasion) qs.set('occasion', params.occasion);
    if (params.topId) qs.set('topId', params.topId);
    if (params.maxBudget) qs.set('maxBudget', String(params.maxBudget));
    return request(`/api/stylist/suggest?${qs.toString()}`);
  },

  evaluateLook(payload) {
    return request('/api/stylist/evaluate', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  getOutfits() {
    return request('/api/outfits');
  },

  getOutfitByCode(code) {
    return request(`/api/outfits/${encodeURIComponent(code)}`);
  },

  saveOutfit(payload) {
    return request('/api/outfits', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  upvoteOutfit(id) {
    return request(`/api/outfits/${encodeURIComponent(id)}/save`, { method: 'POST' });
  },

  getCart() {
    return request('/api/cart');
  },

  addToCart(payload) {
    return request('/api/cart', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  updateCartItem(itemId, payload) {
    return request(`/api/cart/${encodeURIComponent(itemId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });
  },

  removeCartItem(itemId) {
    return request(`/api/cart/${encodeURIComponent(itemId)}`, { method: 'DELETE' });
  },

  getOrders() {
    return request('/api/orders');
  },

  placeOrder(payload) {
    return request('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  submitFeedback(payload) {
    return request('/api/feedback', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  getInsights() {
    return request('/api/insights');
  }
};
