import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Package, Heart, User, ArrowRight, Printer } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StoreAPI } from '../api/client';
import ProductCard from '../components/ProductCard';
import { rupee, formatDate, STATUS_COLORS } from '../utils/format';
import { printOrderInvoice } from '../utils/invoicePrint';

export default function AccountPage() {
  const { user, loading, setUser } = useAuth();
  const { pushToast } = useToast();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [profile, setProfile] = useState({ name: '', phone: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setProfile({ name: user.name || '', phone: user.phone || '' });
    StoreAPI.getMyOrders().then((r) => setOrders(r.orders || [])).catch(() => {});
    StoreAPI.getProducts()
      .then((r) => {
        const list = (r.products || []).filter((p) => (user.wishlist || []).includes(p.slug));
        setWishlistProducts(list);
      })
      .catch(() => {});
  }, [user]);

  if (loading) return <div className="py-24 text-center text-cocoa">Loading account...</div>;
  if (!user) return <Navigate to="/login" replace />;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await StoreAPI.updateProfile(profile);
      setUser(res.user);
      pushToast('Profile updated!');
    } catch {
      pushToast('Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light">My Account</p>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-espresso">
            Namaskaram, {user.name}
          </h1>
          <p className="text-sm text-cocoa">
            @{user.username} · {user.email}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
          { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
          { id: 'profile', label: 'Profile Settings', icon: User },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
              tab === id ? 'bg-chilli text-white shadow' : 'bg-white text-espresso border border-chilli/15'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-chilli/10">
              <p className="text-cocoa mb-4">You haven&apos;t placed any orders yet.</p>
              <Link to="/shop" className="px-6 py-2.5 rounded-full bg-chilli text-white text-sm font-semibold">
                Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord._id}
                className="bg-white rounded-3xl p-6 shadow-card border border-chilli/10 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-cream-deep">
                  <div>
                    <span className="font-mono font-bold text-chilli text-base">
                      {ord.trackingId || ord.orderNumber || ord.requestRef}
                    </span>
                    {ord.orderNumber && ord.trackingId && (
                      <span className="text-xs font-mono text-cocoa ml-2">({ord.orderNumber})</span>
                    )}
                    <span className="text-xs text-cocoa ml-3">{formatDate(ord.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full border text-xs font-bold ${
                        STATUS_COLORS[ord.orderStatus] || 'bg-cream'
                      }`}
                    >
                      {ord.orderStatus}
                    </span>
                    <strong className="font-display text-lg text-espresso">{rupee(ord.totalAmount)}</strong>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {ord.items.map((it) => (
                    <div key={`${it.slug}-${it.size}`} className="flex items-center gap-3 bg-cream/50 p-2.5 rounded-2xl">
                      <img src={it.image} alt={it.name} className="w-12 h-12 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <div className="font-semibold text-xs text-espresso truncate">{it.name}</div>
                        <div className="text-[11px] text-cocoa">
                          {it.size} × {it.qty} · {rupee(it.lineTotal)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap justify-end items-center gap-4">
                  <button
                    type="button"
                    onClick={() => printOrderInvoice(ord)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-espresso hover:text-chilli"
                  >
                    <Printer className="w-3.5 h-3.5" /> Download Invoice PDF
                  </button>
                  <Link
                    to={`/track?id=${encodeURIComponent(ord.trackingId || ord.orderNumber || ord.requestRef)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-chilli hover:underline"
                  >
                    View Live Tracking Timeline <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'wishlist' && (
        <div>
          {wishlistProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-chilli/10">
              <p className="text-cocoa mb-4">Your wishlist is empty. Tap the heart icon on any pickle to save it.</p>
              <Link to="/shop" className="px-6 py-2.5 rounded-full bg-chilli text-white text-sm font-semibold">
                Explore Menu
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlistProducts.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-chilli/10 space-y-4"
        >
          <h2 className="font-display text-xl font-bold text-espresso">Update Profile</h2>
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name</label>
            <input
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone Number</label>
            <input
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-chilli hover:bg-chilli-light text-white text-sm font-semibold"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}
    </div>
  );
}
