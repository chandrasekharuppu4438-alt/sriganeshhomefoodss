import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sghf_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const StoreAPI = {
  getHealth: () => api.get('/health').then((r) => r.data),
  getCategories: () => api.get('/categories').then((r) => r.data),
  getProducts: (params = {}) => api.get('/products', { params }).then((r) => r.data),
  getProduct: (slug) => api.get(`/products/${slug}`).then((r) => r.data),
  createProduct: (payload) => api.post('/products', payload).then((r) => r.data),
  updateProduct: (id, payload) => api.put(`/products/${id}`, payload).then((r) => r.data),
  deleteProduct: (id) => api.delete(`/products/${id}`).then((r) => r.data),

  sendOtp: (payload) => api.post('/auth/send-otp', payload).then((r) => r.data),
  verifyOtp: (payload) => api.post('/auth/verify-otp', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  forgotPasswordSendOtp: (email) =>
    api.post('/auth/forgot-password/send-otp', { email }).then((r) => r.data),
  forgotPasswordVerifyOtp: (email, otp) =>
    api.post('/auth/forgot-password/verify-otp', { email, otp }).then((r) => r.data),
  checkResetToken: (token) =>
    api.get(`/auth/reset-password/${encodeURIComponent(token)}`).then((r) => r.data),
  resetPassword: (token, payload) =>
    api.post(`/auth/reset-password/${encodeURIComponent(token)}`, payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  getLoyalty: () => api.get('/auth/loyalty').then((r) => r.data),
  updateProfile: (payload) => api.put('/auth/profile', payload).then((r) => r.data),
  toggleWishlist: (slug) => api.post(`/auth/wishlist/${slug}`).then((r) => r.data),

  getCoupons: () => api.get('/coupons').then((r) => r.data),
  getAllCoupons: () => api.get('/coupons/all').then((r) => r.data),
  createCoupon: (payload) => api.post('/coupons', payload).then((r) => r.data),
  toggleCoupon: (id) => api.patch(`/coupons/${encodeURIComponent(id)}/toggle`).then((r) => r.data),
  deleteCoupon: (id) => api.delete(`/coupons/${encodeURIComponent(id)}`).then((r) => r.data),
  validateCoupon: (code, subtotal) => api.post('/coupons/validate', { code, subtotal }).then((r) => r.data),

  createOrder: (payload) => api.post('/orders', payload).then((r) => r.data),
  submitReceipt: (idOrRef, payload) =>
    api.post(`/orders/${encodeURIComponent(idOrRef)}/receipt`, payload).then((r) => r.data),
  getOrderRequest: (idOrRef) =>
    api.get(`/orders/request/${encodeURIComponent(idOrRef)}`).then((r) => r.data),
  claimTracking: (orderId, requestRef = '') =>
    api.post('/orders/claim-tracking', { orderId, requestRef }).then((r) => r.data),
  getMyOrders: () => api.get('/orders/my').then((r) => r.data),
  trackOrder: (code) => api.get(`/orders/track/${encodeURIComponent(code)}`).then((r) => r.data),
  getAllOrders: (params = {}) => api.get('/orders', { params }).then((r) => r.data),
  verifyOrderPayment: (id, payload = {}) =>
    api.post(`/orders/${encodeURIComponent(id)}/verify-payment`, payload).then((r) => r.data),
  updateOrderStatus: (id, payload) => api.patch(`/orders/${id}/status`, payload).then((r) => r.data),

  getReviews: (productSlug) =>
    api.get(productSlug ? `/reviews/${productSlug}` : '/reviews').then((r) => r.data),
  addReview: (productSlug, payload) => api.post(`/reviews/${productSlug}`, payload).then((r) => r.data),

  createInquiry: (payload) => api.post('/inquiries', payload).then((r) => r.data),
  getInquiries: () => api.get('/inquiries').then((r) => r.data),
  updateInquiry: (id, status) => api.patch(`/inquiries/${id}`, { status }).then((r) => r.data),
  getFestivalBanner: () => api.get('/settings/banner').then((r) => r.data),
  updateFestivalBanner: (payload) => api.put('/settings/banner', payload).then((r) => r.data),
  getKitchenStats: () => api.get('/admin/stats').then((r) => r.data),
  downloadUsersExcel: async () => {
    const res = await api.get('/admin/export/users', { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Sri_Ganesh_Users_Credentials.xlsx';
    a.click();
    URL.revokeObjectURL(url);
  },
  downloadOrdersExcel: async () => {
    const res = await api.get('/admin/export/orders', { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Sri_Ganesh_Orders_Report.xlsx';
    a.click();
    URL.revokeObjectURL(url);
  },
};
