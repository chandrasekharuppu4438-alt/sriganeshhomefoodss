import React from 'react';
import { Check, X } from 'lucide-react';

export function evaluatePasswordStrength(password = '') {
  const rules = [
    { key: 'len', label: '8+ characters', pass: password.length >= 8 },
    { key: 'upper', label: 'Capital letter (A–Z)', pass: /[A-Z]/.test(password) },
    { key: 'lower', label: 'Small letter (a–z)', pass: /[a-z]/.test(password) },
    { key: 'num', label: 'Number (0–9)', pass: /[0-9]/.test(password) },
    { key: 'sym', label: 'Special symbol (!@#$...)', pass: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = rules.filter((r) => r.pass).length;
  return { rules, score, isStrong: score === 5 };
}

export default function PasswordStrengthMeter({ password }) {
  const { rules, score } = evaluatePasswordStrength(password);
  const pct = (score / 5) * 100;

  const label =
    score === 0
      ? 'Enter a strong password'
      : score <= 2
      ? 'Weak'
      : score <= 4
      ? 'Almost strong'
      : 'Strong Password ✓';

  const barColor =
    score <= 2 ? 'bg-red-500' : score <= 4 ? 'bg-amber-500' : 'bg-leaf';

  return (
    <div className="mt-2 p-3 rounded-xl bg-cream/70 border border-chilli/10 space-y-2">
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span className="text-cocoa">Password Strength</span>
        <span className={score === 5 ? 'text-leaf' : score <= 2 ? 'text-red-600' : 'text-amber-700'}>
          {label}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-cream-deep overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-0.5">
        {rules.map((r) => (
          <div
            key={r.key}
            className={`flex items-center gap-1.5 text-[11px] font-medium ${
              r.pass ? 'text-leaf' : 'text-cocoa/75'
            }`}
          >
            {r.pass ? (
              <Check className="w-3.5 h-3.5 text-leaf shrink-0" />
            ) : (
              <X className="w-3.5 h-3.5 text-cocoa/40 shrink-0" />
            )}
            <span>{r.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
