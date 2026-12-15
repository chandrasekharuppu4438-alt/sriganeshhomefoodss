import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Copy, Check, Clock, X } from 'lucide-react';
import { StoreAPI } from '../api/client';
import { useToast } from '../context/ToastContext';

function formatCountdown(targetIso) {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) return null;
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return `${days}d ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export default function FestivalBanner() {
  const { pushToast } = useToast();
  const [banner, setBanner] = useState(null);
  const [countdown, setCountdown] = useState('');
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    StoreAPI.getFestivalBanner()
      .then((res) => {
        if (res.banner?.active) {
          setBanner(res.banner);
          setCountdown(formatCountdown(res.banner.endsAt) || '');
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!banner?.endsAt) return;
    const timer = setInterval(() => {
      setCountdown(formatCountdown(banner.endsAt) || '');
    }, 1000);
    return () => clearInterval(timer);
  }, [banner]);

  if (!banner || !banner.active || dismissed) return null;

  const copyCode = () => {
    if (!banner.couponCode) return;
    navigator.clipboard?.writeText(banner.couponCode).catch(() => {});
    setCopied(true);
    pushToast(`Copied promo code ${banner.couponCode}!`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gradient-to-r from-espresso via-[#4a120a] to-espresso text-cream border-b border-turmeric/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-turmeric text-espresso text-[11px] font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3 h-3" /> {banner.badge || 'Festival Offer'}
          </span>
          <strong className="text-white">{banner.title}</strong>
          {banner.couponCode && (
            <button
              type="button"
              onClick={copyCode}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-turmeric/50 font-mono text-xs font-bold text-turmeric"
            >
              {banner.couponCode}
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 ml-auto">
          {countdown && (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-turmeric font-bold bg-black/25 px-2.5 py-1 rounded-lg border border-white/10">
              <Clock className="w-3.5 h-3.5" /> {countdown}
            </span>
          )}
          {banner.ctaLink && (
            <Link
              to={banner.ctaLink}
              className="px-3.5 py-1 rounded-full bg-turmeric hover:bg-amber-400 text-espresso text-xs font-extrabold transition-colors"
            >
              {banner.ctaLabel || 'Shop Offer'}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="text-cream/60 hover:text-white p-0.5"
            aria-label="Close festival banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
