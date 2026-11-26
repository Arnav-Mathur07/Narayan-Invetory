const BASE_URL = '/api/v1';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  if (options.body && !(options.body instanceof FormData)) {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(url, config);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Request failed with status ${response.status}`);
  }
  return response.json();
}

export const api = {
  // Dashboard
  getDashboardSummary: () => request('/dashboard/summary'),
  getInventoryHealth: () => request('/dashboard/inventory-health'),
  getSalesTrends: (storeId, productId, days = 30) => {
    const params = new URLSearchParams({ days: days.toString() });
    if (storeId) params.append('store_id', storeId);
    if (productId) params.append('product_id', productId);
    return request(`/dashboard/sales-trends?${params.toString()}`);
  },

  // Stores & Products
  getStores: () => request('/stores'),
  getStore: (id) => request(`/stores/${id}`),
  getProducts: (categoryId) => {
    const params = categoryId ? `?category_id=${categoryId}` : '';
    return request(`/products${params}`);
  },
  getCategories: () => request('/products/categories'),
  getSuppliers: () => request('/products/suppliers'),

  // Forecasting
  getForecasts: (storeId, productId) => {
    const params = new URLSearchParams();
    if (storeId) params.append('store_id', storeId);
    if (productId) params.append('product_id', productId);
    return request(`/forecasts?${params.toString()}`);
  },
  generateForecast: (data) => request('/forecasts/generate', {
    method: 'POST',
    body: data
  }),
  getModelPerformance: (storeId, productId) => {
    const params = new URLSearchParams();
    if (storeId) params.append('store_id', storeId);
    if (productId) params.append('product_id', productId);
    return request(`/forecasts/performance?${params.toString()}`);
  },

  // Inventory
  getInventoryStatus: (storeId, categoryId, riskLevel) => {
    const params = new URLSearchParams();
    if (storeId) params.append('store_id', storeId);
    if (categoryId) params.append('category_id', categoryId);
    if (riskLevel) params.append('risk_level', riskLevel);
    return request(`/inventory?${params.toString()}`);
  },
  getRecommendations: (storeId, riskLevel, status) => {
    const params = new URLSearchParams();
    if (storeId) params.append('store_id', storeId);
    if (riskLevel) params.append('risk_level', riskLevel);
    if (status) params.append('status', status);
    return request(`/inventory/recommendations?${params.toString()}`);
  },
  updateRecommendationStatus: (recId, status) => request(`/inventory/recommendations/${recId}`, {
    method: 'PATCH',
    body: { status }
  }),
  triggerOptimization: (serviceLevel = 0.95) => request(`/inventory/optimize?service_level=${serviceLevel}`, {
    method: 'POST'
  }),

  // Transfers
  getTransferRecommendations: (fromStoreId, toStoreId, status) => {
    const params = new URLSearchParams();
    if (fromStoreId) params.append('from_store_id', fromStoreId);
    if (toStoreId) params.append('to_store_id', toStoreId);
    if (status) params.append('status', status);
    return request(`/transfers/recommendations?${params.toString()}`);
  },
  updateTransferStatus: (transferId, status) => request(`/transfers/recommendations/${transferId}`, {
    method: 'PATCH',
    body: { status }
  }),
  generateTransfers: () => request('/transfers/generate', {
    method: 'POST'
  }),

  // Data Pipeline
  getDataStatus: () => request('/data/status'),
  getDataQualityReport: () => request('/data/quality'),
  uploadCSV: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${BASE_URL}/data/upload`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Upload failed');
    }
    return res.json();
  },
  seedDataset: () => request('/data/seed', { method: 'POST' }),

  // Settings & Models
  getRegisteredModels: () => request('/models'),
  getSettings: () => request('/settings'),
  updateSettings: (settingsData) => request('/settings', {
    method: 'POST',
    body: settingsData
  })
};
