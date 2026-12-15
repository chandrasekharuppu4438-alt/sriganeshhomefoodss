export function estimateDeliveryByPincode(rawPin) {
  const pin = String(rawPin || '').replace(/\D/g, '');
  if (pin.length !== 6) {
    return { valid: false, message: 'Please enter a valid 6-digit Indian PIN code.' };
  }

  const p3 = pin.slice(0, 3);
  const p2 = Number(pin.slice(0, 2));

  if (p3 === '522' || p3 === '520' || p3 === '521') {
    return {
      valid: true,
      zone: 'Koppuravuru / Guntur / Vijayawada Express',
      days: '1–2 Days',
      pickupAvailable: true,
      note: 'Super-fast local dispatch from our Koppuravuru kitchen. Free Self Pickup also available!',
    };
  }

  if (p2 >= 50 && p2 <= 53) {
    return {
      valid: true,
      zone: 'Andhra Pradesh & Telangana',
      days: '2–3 Days',
      pickupAvailable: false,
      note: 'Express regional courier in leak-proof double-sealed jars. Free shipping above ₹999.',
    };
  }

  if ([56, 60, 40, 41, 11, 12, 70, 38].includes(p2)) {
    return {
      valid: true,
      zone: 'Metro Express Courier (Bengaluru / Chennai / Mumbai / Delhi / Pune / Kolkata)',
      days: '3–4 Days',
      pickupAvailable: false,
      note: 'Freshly packed & shipped via air/express courier. Free shipping above ₹999.',
    };
  }

  if (p2 >= 11 && p2 <= 85) {
    return {
      valid: true,
      zone: 'Pan-India Courier Service',
      days: '3–5 Days',
      pickupAvailable: false,
      note: 'Vacuum-sealed, leak-proof jars shipped across India. Free shipping above ₹999.',
    };
  }

  return {
    valid: false,
    message: 'Unrecognized Indian PIN code. Please double-check your 6-digit PIN.',
  };
}
