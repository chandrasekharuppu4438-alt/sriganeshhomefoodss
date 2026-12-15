// Product catalogue for Sri Ganesh Home Foods.
// Edit names, prices (₹ per size) and descriptions here — the whole site updates automatically.
window.SGHF_CATEGORIES = [
  { id: "veg-pickles", name: "Veg Pickles", te: "శాకాహార పచ్చళ్ళు", image: "images/avakaya.jpg", blurb: "Avakaya, gongura & more, the way Ammamma made them" },
  { id: "nonveg-pickles", name: "Non-Veg Pickles", te: "మాంసాహార పచ్చళ్ళు", image: "images/chicken.jpg", blurb: "Chicken, mutton, prawns & fish, slow-cooked in spice" },
  { id: "snacks", name: "Snacks", te: "పిండి వంటలు", image: "images/murukulu.jpg", blurb: "Crunchy murukulu, chekkalu & boondi for tea time" },
  { id: "podis", name: "Podis & Others", te: "పొడులు & ఇతరాలు", image: "images/kandipodi.jpg", blurb: "Spice powders for hot rice & ghee, plus vadiyalu" },
];

const STD = ["250 g", "500 g", "1 kg"];

window.SGHF_PRODUCTS = [
  // Veg pickles
  { id: "avakaya", cat: "veg-pickles", name: "Mango Avakaya", te: "ఆవకాయ", desc: "Raw mango chunks in mustard, red chilli & cold-pressed oil. The king of Andhra pickles.", image: "images/avakaya.jpg", sizes: STD, prices: [200, 400, 800], best: true },
  { id: "gongura", cat: "veg-pickles", name: "Gongura Pickle", te: "గోంగూర పచ్చడి", desc: "Tangy sorrel leaves roasted with chillies & garlic. Andhra's pride on a plate.", image: "images/gongura.jpg", sizes: STD, prices: [200, 400, 800], best: true },
  { id: "tomato", cat: "veg-pickles", name: "Tomato Pickle", te: "టమాటా పచ్చడి", desc: "Ripe tomatoes slow-cooked with tamarind and tempered with mustard seeds.", image: "images/tomato.jpg", sizes: STD, prices: [180, 360, 720] },
  { id: "lemon", cat: "veg-pickles", name: "Lemon Pickle", te: "నిమ్మకాయ పచ్చడి", desc: "Juicy lemon pieces cured in salt, turmeric & spicy masala.", image: "images/lemon.jpg", sizes: STD, prices: [180, 360, 720] },
  { id: "ginger", cat: "veg-pickles", name: "Ginger Pickle", te: "అల్లం పచ్చడి", desc: "Fresh ginger, tamarind & jaggery: sweet, sour and spicy all at once.", image: "images/ginger.jpg", sizes: STD, prices: [200, 400, 800] },
  { id: "amla", cat: "veg-pickles", name: "Usirikaya Pickle", te: "ఉసిరికాయ పచ్చడి", desc: "Indian gooseberries in a fiery masala. Full of flavour and goodness.", image: "images/amla.jpg", sizes: STD, prices: [200, 400, 800] },

  // Non-veg pickles
  { id: "chicken", cat: "nonveg-pickles", name: "Boneless Chicken Pickle", te: "చికెన్ పచ్చడి", desc: "Tender boneless chicken fried crisp and soaked in garlic-chilli masala.", image: "images/chicken.jpg", sizes: STD, prices: [400, 800, 1600], nonveg: true, best: true },
  { id: "mutton", cat: "nonveg-pickles", name: "Mutton Pickle", te: "మటన్ పచ్చడి", desc: "Succulent mutton pieces slow-cooked with whole spices & curry leaves.", image: "images/mutton.jpg", sizes: STD, prices: [550, 1100, 2200], nonveg: true },
  { id: "prawns", cat: "nonveg-pickles", name: "Prawns Pickle", te: "రొయ్యల పచ్చడి", desc: "Coastal-style prawns roasted in spicy red masala. A seafood lover's favourite.", image: "images/prawns.jpg", sizes: STD, prices: [500, 1000, 2000], nonveg: true, best: true },
  { id: "fish", cat: "nonveg-pickles", name: "Fish Pickle", te: "చేపల పచ్చడి", desc: "Boneless fish pieces fried and pickled in tangy Andhra masala.", image: "images/fish.jpg", sizes: STD, prices: [450, 900, 1800], nonveg: true },

  // Snacks
  { id: "murukulu", cat: "snacks", name: "Murukulu", te: "మురుకులు", desc: "Crisp rice-flour spirals with sesame & cumin. Pure tea-time joy.", image: "images/murukulu.jpg", sizes: STD, prices: [120, 240, 480], best: true },
  { id: "chekkalu", cat: "snacks", name: "Chekkalu", te: "చెక్కలు", desc: "Thin rice crackers with chana dal, curry leaves & green chilli.", image: "images/chekkalu.jpg", sizes: STD, prices: [120, 240, 480] },
  { id: "boondi", cat: "snacks", name: "Kara Boondi", te: "కారపు బూందీ", desc: "Spicy gram-flour pearls tossed with peanuts and curry leaves.", image: "images/boondi.jpg", sizes: STD, prices: [110, 220, 440] },
  { id: "mixture", cat: "snacks", name: "Andhra Mixture", te: "మిక్చర్", desc: "A crunchy mix of sev, boondi, peanuts & roasted dal.", image: "images/mixture.jpg", sizes: STD, prices: [120, 240, 480] },

  // Podis & others
  { id: "kandipodi", cat: "podis", name: "Kandi Podi", te: "కంది పొడి", desc: "Roasted toor dal powder. Mix with hot rice and a spoon of ghee.", image: "images/kandipodi.jpg", sizes: STD, prices: [100, 200, 400], best: true },
  { id: "karampodi", cat: "podis", name: "Karam Podi", te: "కారం పొడి", desc: "Classic idli-dosa chilli powder with garlic and roasted lentils.", image: "images/karampodi.jpg", sizes: STD, prices: [100, 200, 400] },
  { id: "kobbaripodi", cat: "podis", name: "Kobbari Podi", te: "కొబ్బరి పొడి", desc: "Dry coconut roasted with chillies & lentils. Mild and aromatic.", image: "images/kobbaripodi.jpg", sizes: STD, prices: [110, 220, 440] },
  { id: "nuvvulapodi", cat: "podis", name: "Nuvvula Podi", te: "నువ్వుల పొడి", desc: "Roasted sesame spice powder, nutty and full of flavour.", image: "images/nuvvulapodi.jpg", sizes: STD, prices: [110, 220, 440] },
  { id: "vadiyalu", cat: "podis", name: "Vadiyalu & Appadalu", te: "వడియాలు", desc: "Sun-dried fryums & papads made at home. Fry and serve crisp.", image: "images/vadiyalu.jpg", sizes: STD, prices: [150, 300, 600] },
];
