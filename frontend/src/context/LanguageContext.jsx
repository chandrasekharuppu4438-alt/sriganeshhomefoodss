import React, { createContext, useContext, useEffect, useState } from 'react';

const LanguageContext = createContext(null);
const LANG_KEY = 'sghf_lang_v1';

const DICT = {
  en: {
    navHome: 'Home',
    navShop: 'Shop Menu',
    navCombos: 'Gift Combos',
    navVeg: 'Veg Pickles',
    navNonVeg: 'Non-Veg',
    navTrack: 'Track Order',
    navSignIn: 'Sign In',
    navCart: 'Cart',
    heroBadge: 'Koppuravuru Heritage Kitchen · Since Generations',
    heroTitle1: 'Homemade Andhra',
    heroTitleEm: 'pickles',
    heroTitle2: ', snacks & podis',
    heroLead:
      'Small-batch veg & non-veg pickles sun-cured with Guntur chillies, stone-ground spices and pure cold-pressed oils. Freshly packed and shipped across India.',
    ctaMenu: 'Explore Full Menu',
    ctaCombos: 'Build Gift Combo',
    ctaWa: 'Order on WhatsApp',
    catEyebrow: 'Shop By Category',
    catHeading: 'Our Kitchen Menu',
    bestEyebrow: 'Handcrafted Delicacies',
    bestHeading: 'Customer Favourites & Fresh Batches',
    viewAll: 'Browse Complete Catalog & Filters',
    storyEyebrow: 'Our Story',
    storyHeading: 'A family kitchen in Koppuravuru, Andhra Pradesh',
    reviewsHeading: 'Loved by Telugu homes across India',
    faqHeading: 'Frequently Asked Questions',
    bulkHeading: 'Bulk & Function Inquiry',
    printInvoice: 'Download / Print Invoice PDF',
    checkDelivery: 'Check Delivery Time',
  },
  te: {
    navHome: 'హోమ్',
    navShop: 'మెనూ',
    navCombos: 'గిఫ్ట్ కాంబోస్',
    navVeg: 'శాకాహార పచ్చళ్ళు',
    navNonVeg: 'మాంసాహార పచ్చళ్ళు',
    navTrack: 'ఆర్డర్ ట్రాక్',
    navSignIn: 'లాగిన్',
    navCart: 'కార్ట్',
    heroBadge: 'కొప్పురావూరు ఇంటి వంటశాల · తరతరాల రుచి',
    heroTitle1: 'అసలైన ఆంధ్రా ఇంటి',
    heroTitleEm: 'పచ్చళ్ళు',
    heroTitle2: ', పిండి వంటలు & పొడులు',
    heroLead:
      'గుంటూరు మిర్చి, గానుగ నూనె మరియు చేతితో దంచిన మసాలాలతో ఎటువంటి ప్రిజర్వేటివ్స్ లేకుండా అప్పటికప్పుడు తయారు చేసి భారతదేశమంతా డెలివరీ చేస్తాము.',
    ctaMenu: 'పూర్తి మెనూ చూడండి',
    ctaCombos: 'గిఫ్ట్ కాంబో తయారు చేయండి',
    ctaWa: 'వాట్సాప్‌లో ఆర్డర్ చేయండి',
    catEyebrow: 'విభాగాల వారీగా',
    catHeading: 'మా వంటకాలు',
    bestEyebrow: 'అందరికీ నచ్చినవి',
    bestHeading: 'బెస్ట్ సెల్లర్స్ & తాజా బ్యాచ్‌లు',
    viewAll: 'అన్ని వంటకాలు చూడండి',
    storyEyebrow: 'మా కథ',
    storyHeading: 'కొప్పురావూరులో మా కుటుంబ వంటశాల',
    reviewsHeading: 'భారతదేశమంతా తెలుగు కుటుంబాల ఆదరణ',
    faqHeading: 'తరచుగా అడిగే ప్రశ్నలు',
    bulkHeading: 'పెళ్ళిళ్ళు & బల్క్ ఆర్డర్ విచారణ',
    printInvoice: 'ఇన్‌వాయిస్ PDF డౌన్‌లోడ్ / ప్రింట్',
    checkDelivery: 'డెలివరీ సమయం చెక్ చేయండి',
  },
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'te' ? 'te' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang === 'te' ? 'te' : 'en';
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'te' : 'en'));
  const t = (key) => DICT[lang]?.[key] || DICT.en[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
