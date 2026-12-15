import React, { useEffect, useState } from 'react';
import { Flame, Clock } from 'lucide-react';

function getBatchCountdown() {
  // Compute IST (UTC+5:30) time remaining to 6:00 PM cutoff
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utcMs + 5.5 * 3600000);

  const cutoff = new Date(ist);
  cutoff.setHours(18, 0, 0, 0);
  let label = 'tomorrow morning’s';
  if (ist >= cutoff) {
    cutoff.setDate(cutoff.getDate() + 1);
    label = 'the next fresh';
  }
  const diffMs = cutoff.getTime() - ist.getTime();
  const hrs = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  return { hrs, mins, label };
}

export default function FreshBatchCountdown() {
  const [info, setInfo] = useState(getBatchCountdown);

  useEffect(() => {
    const id = setInterval(() => setInfo(getBatchCountdown()), 60000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-turmeric/60 flex items-start gap-2.5 text-xs text-espresso">
      <Flame className="w-4 h-4 text-chilli shrink-0 mt-0.5" />
      <div className="leading-relaxed">
        <strong className="text-chilli">Fresh Koppuravuru Batch Schedule:</strong> Order within{' '}
        <span className="inline-flex items-center gap-1 font-mono font-bold bg-white px-2 py-0.5 rounded-md border border-turmeric/50 text-espresso">
          <Clock className="w-3 h-3 text-chilli" /> {info.hrs}h {info.mins}m
        </span>{' '}
        to join {info.label} small-batch cooking (delivered in <strong>3–5 days</strong>).
      </div>
    </div>
  );
}
