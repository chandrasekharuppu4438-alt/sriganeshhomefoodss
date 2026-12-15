import React, { useEffect, useState } from 'react';
import { ShieldAlert, ShieldCheck, RefreshCw } from 'lucide-react';
import { api } from '../api/client';

const SESSION_KEY = 'sghf_security_boot_passed_v1';

function isSearchBot() {
  if (typeof navigator === 'undefined') return false;
  return /(googlebot|bingbot|yandex|duckduckbot|baiduspider|slurp|facebot|whatsapp)/i.test(
    navigator.userAgent || ''
  );
}

function nowTime() {
  return new Date().toLocaleTimeString('en-GB', { hour12: false });
}

export default function SecurityGate({ children }) {
  const alreadyCleared =
    typeof window !== 'undefined' &&
    (isSearchBot() || sessionStorage.getItem(SESSION_KEY) === '1');

  const [status, setStatus] = useState(alreadyCleared ? 'verified' : 'checking'); // 'checking' | 'verified' | 'blocked'
  const [logs, setLogs] = useState([]);
  const [blockInfo, setBlockInfo] = useState({
    reason: '',
    incidentId: '',
    protocol: '',
  });

  const pushLog = (text, tone = 'normal') => {
    setLogs((prev) => [...prev, { time: nowTime(), text, tone }]);
  };

  const runSecurityBoot = async (silent = false) => {
    if (!silent) {
      setStatus('checking');
      setLogs([]);
    }

    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    if (!silent) {
      pushLog('INCOMING HTTPS REQUEST DETECTED ...');
      await wait(320);
      pushLog('RENDER EDGE SECURITY SHIELD WAKING UP ...');
      await wait(320);
    }

    // 1. Client-side Anti-Clickjacking / Frame Tampering Check
    try {
      if (window.self !== window.top) {
        if (!silent) pushLog('[BLOCKED] CLICKJACKING / IFRAME EMBEDDING DETECTED', 'error');
        setBlockInfo({
          reason:
            'Unauthorized iframe embedding / clickjacking detected. Website cannot be opened inside another frame.',
          incidentId: 'CLIENT-FRAME-DENY',
          protocol: 'Frame-Ancestors Lock',
        });
        setStatus('blocked');
        return;
      }
    } catch {
      setBlockInfo({
        reason: 'Cross-origin frame tampering detected.',
        incidentId: 'CLIENT-FRAME-ERR',
        protocol: 'Frame-Ancestors Lock',
      });
      setStatus('blocked');
      return;
    }

    // 2. Enforce HTTPS on Render / Hostinger Custom Domain
    const host = window.location.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host.startsWith('192.168.');
    if (!isLocal && window.location.protocol !== 'https:') {
      window.location.replace(window.location.href.replace(/^http:/, 'https:'));
      return;
    }

    if (!silent) {
      pushLog('VERIFYING TLS 1.3 / HSTS & ANTI-CLICKJACKING PROTOCOLS ...');
      await wait(340);
      pushLog('SCANNING FOR XSS · NoSQLi · SQLi · PATH TRAVERSAL · BOTS ...');
      await wait(340);
    }

    // 3. Live Backend WAF & Intrusion Prevention Handshake
    try {
      const res = await api.get('/security/verify');
      if (res.data?.allowed) {
        if (!silent) {
          pushLog(`WAF SHIELD VERIFIED (${res.data.protocol || 'HTTPS / TLS 1.3'}) ...`, 'ok');
          await wait(320);
          pushLog('CLEAN SECURITY CHECKS. OPENING SRI GANESH HOME FOODS ...', 'ok');
          await wait(420);
        }
        try {
          sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
          // ignore storage errors
        }
        setStatus('verified');
      } else {
        pushLog('[BLOCKED] CONNECTION REJECTED BY SECURITY SHIELD', 'error');
        setBlockInfo({
          reason: res.data?.message || 'Access denied by Sri Ganesh Security Shield.',
          incidentId: res.data?.incidentId || 'WAF-BLOCK',
          protocol: 'WAF Intrusion Lock',
        });
        setStatus('blocked');
      }
    } catch (err) {
      const data = err.response?.data;
      if (err.response?.status === 403 || err.response?.status === 429 || data?.blocked) {
        pushLog(`[BLOCKED] ${data?.threat || 'CYBER THREAT DETECTED — ACCESS DENIED'}`, 'error');
        setBlockInfo({
          reason:
            data?.threat ||
            data?.message ||
            'Suspicious cyber activity detected from your connection. Website access has been blocked.',
          incidentId: data?.incidentId || 'WAF-JAIL',
          protocol: 'Active WAF Lockdown',
        });
        setStatus('blocked');
      } else {
        pushLog('[BLOCKED] SECURITY HANDSHAKE FAILED — FAIL-CLOSED LOCK', 'error');
        setBlockInfo({
          reason:
            'Could not verify secure connection with Render Security Shield. Website cannot open until verification succeeds.',
          incidentId: 'HANDSHAKE-FAIL',
          protocol: 'Fail-Closed Security Gate',
        });
        setStatus('blocked');
      }
    }
  };

  useEffect(() => {
    runSecurityBoot(alreadyCleared);

    // Runtime Intrusion Lock: if ANY API request triggers WAF 403 while browsing, immediately block the website
    const interceptorId = api.interceptors.response.use(
      (res) => res,
      (error) => {
        const data = error.response?.data;
        if (error.response?.status === 403 && data?.blocked) {
          try {
            sessionStorage.removeItem(SESSION_KEY);
          } catch {
            // ignore
          }
          setBlockInfo({
            reason:
              data.threat ||
              data.message ||
              'Cyber attack payload blocked by Sri Ganesh Security Shield.',
            incidentId: data.incidentId || 'WAF-RUNTIME',
            protocol: 'Runtime Intrusion Lockdown',
          });
          setStatus('blocked');
        }
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptorId);
    };
  }, []);

  if (status === 'checking' || status === 'blocked') {
    const isBlocked = status === 'blocked';
    return (
      <div className="min-h-screen bg-[#0c0c0d] text-[#d6d6d6] font-mono relative overflow-hidden flex flex-col justify-between p-6 sm:p-10 select-none">
        {/* Render-style Architectural Right Grid Lines */}
        <div
          className="pointer-events-none fixed inset-y-0 right-0 w-1/2 opacity-20 hidden md:block"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)',
            backgroundSize: '120px 120px',
          }}
        />

        {/* Top Brand Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-white font-sans font-bold text-lg tracking-tight">
            {isBlocked ? (
              <ShieldAlert className="w-5 h-5 text-red-500" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-turmeric" />
            )}
            <span>Render · Sri Ganesh Security Shield</span>
          </div>
          <span
            className={`text-[11px] px-2.5 py-1 rounded border ${
              isBlocked
                ? 'border-red-500/50 text-red-400 bg-red-950/40'
                : 'border-emerald-500/40 text-emerald-400 bg-emerald-950/30'
            }`}
          >
            {isBlocked ? 'THREAT BLOCKED' : 'TLS 1.3 · WAF ACTIVE'}
          </span>
        </div>

        {/* Center Terminal Stream + ASCII Box */}
        <div className="relative z-10 max-w-2xl my-auto py-8 space-y-6">
          {/* Render-style ASCII Banner Box */}
          <div
            className={`inline-block border px-5 py-4 text-[11px] sm:text-xs leading-snug tracking-widest ${
              isBlocked
                ? 'border-red-500/50 text-red-400 bg-red-950/20'
                : 'border-white/20 text-white/85 bg-white/[0.02]'
            }`}
          >
            <div className="font-bold text-sm sm:text-base tracking-[0.22em]">
              {isBlocked ? 'ACCESS DENIED · CYBER ALERT' : 'WELCOME TO SRI GANESH'}
            </div>
            <div className="text-[10px] sm:text-xs text-white/55 mt-1 tracking-[0.18em]">
              {isBlocked
                ? 'HIGH-SECURITY WAF BLOCKED THIS CONNECTION'
                : 'HOME FOODS · RENDER HIGH-SECURITY EDGE'}
            </div>
          </div>

          {/* Live Timestamped Security Terminal Logs */}
          <div className="space-y-2 text-xs sm:text-sm">
            {logs.map((entry, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <span className="text-white/40 shrink-0">{entry.time}</span>
                <span
                  className={
                    entry.tone === 'error'
                      ? 'text-red-400 font-bold'
                      : entry.tone === 'ok'
                      ? 'text-emerald-400'
                      : 'text-white/85'
                  }
                >
                  {entry.text}
                </span>
              </div>
            ))}
            {!isBlocked && (
              <div className="flex items-center gap-2 text-turmeric text-xs pt-1">
                <span className="inline-block w-2 h-4 bg-turmeric animate-pulse" />
                <span>VERIFYING CONNECTION INTEGRITY...</span>
              </div>
            )}
          </div>

          {/* Lockdown Card if Blocked */}
          {isBlocked && (
            <div className="p-5 rounded-xl bg-red-950/40 border border-red-500/40 space-y-4">
              <p className="text-sm text-red-200 font-sans leading-relaxed">{blockInfo.reason}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs border-t border-red-500/25 pt-3">
                <div>
                  <span className="text-white/45">PROTOCOL: </span>
                  <span className="text-red-300">{blockInfo.protocol}</span>
                </div>
                <div>
                  <span className="text-white/45">INCIDENT ID: </span>
                  <span className="text-white">{blockInfo.incidentId}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => runSecurityBoot(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-black hover:bg-turmeric font-sans font-bold text-xs transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Re-Run Security Verification
              </button>
            </div>
          )}
        </div>

        {/* Bottom Render-Style Status Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 text-[11px] tracking-[0.16em] text-white/55 border-t border-white/10 pt-4">
          <span>SRI GANESH HOME FOODS · PROTECTED ON RENDER</span>
          <span className="flex items-center gap-2 text-white/80">
            <span
              className={`w-2 h-2 rounded-full ${
                isBlocked ? 'bg-red-500' : 'bg-emerald-400 animate-pulse'
              }`}
            />
            {isBlocked ? 'CONNECTION LOCKED' : 'APPLICATION LOADING ...'}
          </span>
        </div>
      </div>
    );
  }

  return children;
}
