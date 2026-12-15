import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Package,
  Heart,
  User,
  ArrowRight,
  Printer,
  RotateCcw,
  MapPin,
  Plus,
  Trash2,
  Award,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { StoreAPI } from '../api/client';
import ProductCard from '../components/ProductCard';
import { rupee, formatDate, STATUS_COLORS } from '../utils/format';
import { printOrderInvoice } from '../utils/invoicePrint';

export default function AccountPage() {
  const { user, loading, setUser } = useAuth();
  const { addItem, setDrawerOpen } = useCart();
  const { pushToast } = useToast();

  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loyalty, setLoyalty] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const [profile, setProfile] = useState({ name: '', phone: '' });
  const [saving, setSaving] = useState(false);

  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: 'Andhra Pradesh',
    pincode: '',
  });
  const [savingAddr, setSavingAddr] = useState(false);

  useEffect(() => {
    if (!user) return;
    setProfile({ name: user.name || '', phone: user.phone || '' });
    setNewAddr((prev) => ({
      ...prev,
      fullName: prev.fullName || user.name || '',
      phone: prev.phone || user.phone || '',
    }));
    StoreAPI.getMyOrders().then((r) => setOrders(r.orders || [])).catch(() => {});
    StoreAPI.getProducts().then((r) => setAllProducts(r.products || [])).catch(() => {});
    StoreAPI.getLoyalty().then((r) => setLoyalty(r.loyalty || null)).catch(() => {});
  }, [user]);

  if (loading) return <div className="py-24 text-center text-cocoa">Loading account...</div>;
  if (!user) return <Navigate to="/login" replace />;

  const wishlistProducts = allProducts.filter((p) => (user.wishlist || []).includes(p.slug));
  const addresses = user.addresses || [];

  const handleReorder = (ord) => {
    let addedCount = 0;
    for (const item of ord.items || []) {
      const prod = allProducts.find((p) => p.slug === item.slug);
      if (prod) {
        const vIdx = Math.max(
          0,
          (prod.variants || []).findIndex((v) => v.size === item.size)
        );
        addItem(prod, vIdx, item.qty);
        addedCount++;
      }
    }
    if (addedCount > 0) {
      pushToast(`Re-added ${addedCount} item(s) to your cart!`);
      setDrawerOpen(true);
    } else {
      pushToast('Items from this order could not be re-added.', 'info');
    }
  };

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

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const nextAddresses = [
        ...addresses,
        { ...newAddr, isDefault: addresses.length === 0 },
      ];
      const res = await StoreAPI.updateProfile({ addresses: nextAddresses });
      setUser(res.user);
      setNewAddr({
        label: 'Home',
        fullName: user.name || '',
        phone: user.phone || '',
        street: '',
        city: '',
        state: 'Andhra Pradesh',
        pincode: '',
      });
      pushToast('Delivery address saved!');
    } catch {
      pushToast('Could not save address.', 'error');
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (idx) => {
    const next = addresses.filter((_, i) => i !== idx);
    try {
      const res = await StoreAPI.updateProfile({ addresses: next });
      setUser(res.user);
      pushToast('Address removed.', 'info');
    } catch {
      pushToast('Could not delete address.', 'error');
    }
  };

  const copyReferral = () => {
    if (!loyalty?.referralCode) return;
    navigator.clipboard?.writeText(loyalty.referralCode).catch(() => {});
    setCopiedRef(true);
    pushToast(`Copied referral code ${loyalty.referralCode}!`);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const whatsappInviteUrl = loyalty
    ? `https://wa.me/?text=${encodeURIComponent(
        `Namaskaram! 🌶️ Try authentic homemade Andhra pickles, snacks & podis from Sri Ganesh Home Foods (Koppuravuru): https://www.sriganeshhomefoods.in\nUse code WELCOME10 (or mention my referral ${loyalty.referralCode}) for festive savings!`
      )}`
    : '#';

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

        {loyalty && (
          <button
            type="button"
            onClick={() => setTab('loyalty')}
            className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-espresso text-cream shadow-warm border border-turmeric/40 text-left"
          >
            <Award className="w-7 h-7 text-turmeric shrink-0" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-turmeric font-bold">
                {loyalty.tier}
              </div>
              <div className="font-display text-lg font-black text-white">
                {loyalty.points} Taste Points <span className="text-xs font-sans text-cream/70">(₹{loyalty.redeemValueInr})</span>
              </div>
            </div>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
          { id: 'loyalty', label: `Taste Points & Referral`, icon: Award },
          { id: 'addresses', label: `Saved Addresses (${addresses.length})`, icon: MapPin },
          { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
          { id: 'profile', label: 'Profile Settings', icon: User },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              tab === id ? 'bg-chilli text-white shadow' : 'bg-white text-espresso border border-chilli/15'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* ORDERS + 1-CLICK REORDER */}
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
                <div className="flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-cream-deep">
                  <button
                    type="button"
                    onClick={() => handleReorder(ord)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-turmeric hover:bg-amber-400 text-espresso text-xs font-bold shadow-xs transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> 1-Click Reorder This Box
                  </button>
                  <div className="flex flex-wrap items-center gap-4">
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
                      View Live Tracking <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* LOYALTY TASTE POINTS & REFERRAL */}
      {tab === 'loyalty' && loyalty && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-espresso text-cream rounded-3xl p-7 sm:p-8 shadow-warm space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-turmeric">
                  Sri Ganesh Loyalty Program
                </p>
                <h2 className="font-display text-3xl font-black text-white mt-1">
                  {loyalty.points} Taste Points
                </h2>
                <p className="text-xs text-cream/75 mt-1">
                  Worth <strong>{rupee(loyalty.redeemValueInr)}</strong> · Tier: <strong>{loyalty.tier}</strong>
                </p>
              </div>
              <Award className="w-12 h-12 text-turmeric shrink-0" />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-cream/80">
                <span>VIP Progress</span>
                <span>
                  {loyalty.points} / {loyalty.nextTierPoints} pts
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-turmeric to-amber-300"
                  style={{ width: `${Math.min(100, Math.round((loyalty.points / loyalty.nextTierPoints) * 100))}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-center">
              <div className="p-3 rounded-2xl bg-white/10">
                <div className="font-display font-bold text-lg text-turmeric">+{loyalty.welcomeBonus}</div>
                <div className="text-[11px] text-cream/70">Welcome Bonus</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/10">
                <div className="font-display font-bold text-lg text-turmeric">+{loyalty.earnedFromOrders}</div>
                <div className="text-[11px] text-cream/70">From Orders</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/10">
                <div className="font-display font-bold text-lg text-white">{rupee(loyalty.totalSpent)}</div>
                <div className="text-[11px] text-cream/70">Confirmed Spend</div>
              </div>
            </div>
            <p className="text-xs text-cream/70">
              Earn <strong>1 Taste Point for every ₹20</strong> spent on confirmed orders. Mention your Taste Points in
              WhatsApp checkout notes to redeem on future hampers!
            </p>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl p-7 shadow-card border border-chilli/15 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light">Refer &amp; Earn</p>
            <h3 className="font-display text-2xl font-bold text-espresso">Invite Telugu Families</h3>
            <p className="text-sm text-cocoa leading-relaxed">
              Share your personal referral code with friends &amp; relatives. They enjoy authentic Koppuravuru pickles and
              you unlock bonus Taste Points!
            </p>
            <div className="p-4 rounded-2xl bg-cream border border-chilli/20 flex items-center justify-between gap-2">
              <span className="font-mono font-black text-lg text-chilli">{loyalty.referralCode}</span>
              <button
                type="button"
                onClick={copyReferral}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-espresso text-white text-xs font-bold"
              >
                {copiedRef ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedRef ? 'Copied' : 'Copy'}
              </button>
            </div>
            <a
              href={whatsappInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 rounded-full bg-[#1fa855] hover:bg-[#19934a] text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> Share Invite on WhatsApp
            </a>
          </div>
        </div>
      )}

      {/* SAVED ADDRESSES */}
      {tab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-espresso">Your Saved Addresses</h2>
            {addresses.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center border border-chilli/10 text-sm text-cocoa">
                No saved addresses yet. Add your Home, Office, or Parents&apos; address for 1-click checkout!
              </div>
            ) : (
              addresses.map((addr, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-5 shadow-card border border-chilli/10 flex justify-between gap-4"
                >
                  <div className="text-sm space-y-0.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-turmeric-soft text-chilli text-[11px] font-bold">
                      {addr.label}
                    </span>
                    <div className="font-bold text-espresso pt-1">{addr.fullName} · {addr.phone}</div>
                    <div className="text-xs text-cocoa">
                      {addr.street}, {addr.city}, {addr.state} — {addr.pincode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(idx)}
                    className="p-2 text-cocoa hover:text-red-700 self-start"
                    title="Delete address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="lg:col-span-6 bg-white rounded-3xl p-6 shadow-card border border-chilli/15 space-y-3.5 h-fit"
          >
            <h3 className="font-display text-xl font-bold text-espresso flex items-center gap-2">
              <Plus className="w-5 h-5 text-chilli" /> Add New Delivery Address
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {['Home', "Parents' Home", 'Office'].map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setNewAddr({ ...newAddr, label: lbl })}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    newAddr.label === lbl ? 'border-chilli bg-chilli/5 text-chilli' : 'border-cream-deep bg-cream/50'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Full Name *" value={newAddr.fullName} onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
              <input required placeholder="Phone *" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
            </div>
            <textarea required rows={2} placeholder="Door No, Street, Landmark *" value={newAddr.street} onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
            <div className="grid grid-cols-3 gap-3">
              <input required placeholder="City *" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="px-3 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
              <input required placeholder="State *" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} className="px-3 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
              <input required pattern="[0-9]{6}" maxLength={6} placeholder="PIN *" value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })} className="px-3 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
            </div>
            <button type="submit" disabled={savingAddr} className="w-full py-3 rounded-full bg-chilli hover:bg-chilli-light text-white font-bold text-sm">
              {savingAddr ? 'Saving...' : 'Save Delivery Address'}
            </button>
          </form>
        </div>
      )}

      {/* WISHLIST */}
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

      {/* PROFILE */}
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
