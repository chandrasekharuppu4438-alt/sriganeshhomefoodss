export function rupee(amount) {
  const num = Number(amount) || 0;
  return '₹' + num.toLocaleString('en-IN');
}

export function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const SPICE_STYLES = {
  Mild: { label: 'Mild', flames: 1, cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  Medium: { label: 'Medium', flames: 2, cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  Spicy: { label: 'Spicy', flames: 3, cls: 'bg-orange-50 text-orange-800 border-orange-200' },
  Fiery: { label: 'Fiery Andhra', flames: 4, cls: 'bg-red-50 text-red-800 border-red-200' },
};

export const STATUS_COLORS = {
  'Awaiting Payment': 'bg-yellow-100 text-yellow-900 border-yellow-300',
  'Receipt Submitted': 'bg-sky-100 text-sky-900 border-sky-300',
  Placed: 'bg-amber-100 text-amber-900 border-amber-300',
  Confirmed: 'bg-blue-100 text-blue-900 border-blue-300',
  Preparing: 'bg-orange-100 text-orange-900 border-orange-300',
  Packed: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  Dispatched: 'bg-purple-100 text-purple-900 border-purple-300',
  Delivered: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  Cancelled: 'bg-rose-100 text-rose-900 border-rose-300',
};
