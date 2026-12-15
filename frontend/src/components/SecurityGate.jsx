import React, { useEffect, useState } from 'react';
import { ShieldCheck, ShieldAlert, Lock, RefreshCw } from 'lucide-react';
import { api } from '../api/client';

export default function SecurityGate({ children }) {
  const [state, setState] = useState({
    status: 'checking', // 'checking' | 'verified' | 'blocked'
    reason: '',
    incidentId: '',
    protocol: '',
  });

  const runSecurityHandshake = async () => {
    setState((prev) => ({ ...prev, status: 'checking' }));

    // 1. Client-side Anti-Clickjacking / Frame Protection
    try {
      if (window.self !== window.top) {
        setState({
          status: 'blocked',
          reason: 'Clickjacking / unauthorized iframe embedding detected. Website cannot be opened inside another frame.',
          incidentId: 'CLIENT-FRAME-DENY',
          protocol: 'Frame-Ancestors Lock',
        });
        return;
      }
    } catch {
      setState({
        status: 'blocked',
        reason: 'Cross-origin frame tampering detected.',
        incidentId: 'CLIENT-FRAME-ERR',
        protocol: 'Frame-Ancestors Lock',
      });
      return;
    }

    // 2. Enforce HTTPS on deployed production domains (Render)
    const host = window.location.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host.startsWith('192.168.');
    if (!isLocal && window.location.protocol !== 'https:') {
      window.location.replace(window.location.href.replace(/^http:/, 'https:'));
      return;
    }

    // 3. Backend WAF & Intrusion Shield Pre-Flight Verification
    try {
      const res = await api.get('/security/verify');
      if (res.data?.allowed) {
        setState({
          status: 'verified',
          reason: '',
          incidentId: '',
          protocol: res.data.protocol || 'HTTPS / WAF Active',
        });
      } else {
        setState({
          status: 'blocked',
          reason: res.data?.message || 'Access denied by Sri Ganesh Security Shield.',
          incidentId: res.data?.incidentId || 'WAF-BLOCK',
          protocol: 'Security Shield Lockdown',
        });
      }
    } catch (err) {
      const data = err.response?.data;
      if (err.response?.status === 403 || err.response?.status === 429 || data?.blocked) {
        setState({
          status: 'blocked',
          reason:
            data?.message ||
            data?.threat ||
            'Suspicious cyber activity detected. Access to Sri Ganesh Home Foods has been blocked.',
          incidentId: data?.incidentId || 'WAF-LOCK',
          protocol: 'Intrusion Prevention Lock',
        });
      } else {
        setState({
          status: 'blocked',
          reason: 'Unable to complete encrypted security verification with the server. The website cannot open until security checks pass.',
          incidentId: 'HANDSHAKE-FAIL',
          protocol: 'Fail-Closed Security Gate',
        });
      }
    }
  };

  useEffect(() => {
    runSecurityHandshake();

    // Global runtime intrusion listener: if WAF blocks any in-session attack, immediately lock the website
    const interceptorId = api.interceptors.response.use(
      (res) => res,
      (error) => {
        const data = error.response?.data;
        if (error.response?.status === 403 && data?.blocked) {
          setState({
            status: 'blocked',
            reason: data.threat || data.message || 'Malicious payload blocked by Sri Ganesh Security Shield.',
            incidentId: data.incidentId || 'WAF-RUNTIME',
            protocol: 'Active Runtime Lockdown',
          });
        }
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptorId);
    };
  }, []);

  if (state.status === 'checking') {
    return (
      <div className="min-h-screen bg-espresso text-cream flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-turmeric/15 border border-turmeric/40 flex items-center justify-center mb-5 animate-pulse">
          <ShieldCheck className="w-8 h-8 text-turmeric" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Sri Ganesh Security Shield
        </h1>
        <p className="text-sm text-turmeric-soft/80 mt-2 max-w-md">
          Verifying HTTPS/TLS protocol, WAF integrity, and connection safety before opening the store...
        </p>
        <div className="mt-6 flex items-center gap-2 text-xs text-turmeric font-mono">
          <Lock className="w-3.5 h-3.5" /> High-End Cybersecurity Protocol Handshake
        </div>
      </div>
    );
  }

  if (state.status === 'blocked') {
    return (
      <div className="min-h-screen bg-[#1a0705] text-cream flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-[#2a0d09] border border-red-500/40 rounded-3xl p-8 text-center shadow-2xl space-y-5">
          <div className="w-16 h-16 rounded-full bg-red-500/20 border border-red-500/50 text-red-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-9 h-9" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-400">
              Website Access Blocked
            </p>
            <h1 className="font-display text-3xl font-black text-white mt-1">
              Cyber Security Alert
            </h1>
          </div>
          <p className="text-sm text-cream/85 leading-relaxed">{state.reason}</p>
          <div className="bg-black/30 rounded-2xl p-4 text-xs font-mono text-left space-y-1.5 border border-white/10">
            <div className="flex justify-between">
              <span className="text-cream/60">Protection:</span>
              <span className="text-turmeric">Sri Ganesh WAF + HSTS</span>
            </div>
            <div className="flex justify-between">
              <span className="text-cream/60">Protocol Status:</span>
              <span className="text-red-300">{state.protocol}</span>
            </div>
            {state.incidentId && (
              <div className="flex justify-between">
                <span className="text-cream/60">Incident ID:</span>
                <span className="text-white">{state.incidentId}</span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={runSecurityHandshake}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-turmeric hover:bg-amber-400 text-espresso font-bold text-sm transition-colors"
          >
            <RefreshCw className="w-4 h-4" /> Re-Verify Security Connection
          </button>
        </div>
      </div>
    );
  }

  return children;
}
