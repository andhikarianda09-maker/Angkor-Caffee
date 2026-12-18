const makeItems = (category, subgroup, entries, tags = []) => entries.map(([name, price], index) => ({
  id: `${category}-${subgroup}-${index + 1}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  n: name,
  c: category,
  sub: subgroup,
  e: category === 'Coffee Series' ? '☕' : category === 'Tea & Fresh Mocktail' ? '🥤' : category === 'Food & Snack' ? '🍽️' : '＋',
  p: price,
  d: `${subgroup} · Angkor Coffee`,
  t: [...tags, subgroup.toLowerCase()]
}));

export const MENU_CATEGORIES = [
  { id: 'Coffee Series', label: 'Coffee Series' },
  { id: 'Tea & Fresh Mocktail', label: "Tea & Fresh Mocktail" },
  { id: 'Food & Snack', label: "Food & Snack" },
  { id: 'Optional / Tambahan', label: 'Optional / Tambahan' }
];

export const MENU = [
  ...makeItems('Coffee Series', 'Special Oat Milk', [
    ['Signature Angkor Coffee', 25000], ['Oat Latte', 25000],
    ['Hazelnut Oat Latte', 25000], ['Pandan Oat Latte', 25000]
  ], ['kopi', 'susu', 'oat', 'manis', 'signature']),
  ...makeItems('Coffee Series', 'Dairy Milk', [
    ['Caffe Latte', 20000], ['Signature Angkor Coffee', 23000],
    ['Cappuccino', 20000], ['Mochaccino', 25000]
  ], ['kopi', 'susu', 'panas', 'lembut']),
  ...makeItems('Coffee Series', 'Manual Brew', [
    ['Tubruk', 15000], ['Filter', 25000], ['Vietnam Drip', 15000], ['Cold Brew', 25000]
  ], ['kopi', 'manual brew']),
  ...makeItems('Coffee Series', 'Americano Series', [
    ['Series Original', 23000], ['Series Strawberry', 26000], ['Series Peach', 26000]
  ], ['kopi', 'americano', 'buah', 'dingin', 'segar']),
  ...makeItems('Coffee Series', "Sweet N' Creamy", [
    ['Sanger Angkor', 19000], ['Sanger Doppio', 17000], ['Aren Series', 25000],
    ['Pandan Series', 25000], ['Caramel Macchiato', 24000], ['Hazelnut Latte', 22000],
    ['Vanilla Latte', 20000], ['Butterscotch', 30000], ['Mont Blanc', 30000]
  ], ['kopi', 'susu', 'manis', 'creamy']),
  ...makeItems('Coffee Series', "Milk N' Sweet", [
    ['Taro', 22000], ['Klepon', 23000], ['Matcha', 23000], ['Red Velvet', 22000], ['Chocolatte', 22000]
  ], ['non-kopi', 'susu', 'manis']),
  ...makeItems('Tea & Fresh Mocktail', 'Tea Series', [
    ['Milk Tea', 15000], ['Green Tea', 15000], ['Peach Tea', 17000], ['Lemon Tea', 17000],
    ['Lychee Tea', 17000], ['Strawberry Tea', 17000], ['Kombucha', 20000]
  ], ['teh', 'tea', 'buah', 'segar', 'dingin', 'tanpa kopi']),
  ...makeItems('Tea & Fresh Mocktail', 'Fresh Mocktail', [
    ['Mango Dream', 22000], ['Tropical Summer', 20000],
    ['Tropical Himalaya', 20000], ['Tropical Lemonade', 20000]
  ], ['mocktail', 'buah', 'segar', 'dingin', 'tanpa kopi']),
  ...makeItems('Food & Snack', 'Food Series', [
    ['Rice Bowl Salted Egg', 20000], ['Rice Bowl Sambal Matta', 20000],
    ['Rice Bowl Black Pepper', 20000], ['Nasi Tetangga', 15000],
    ['Indomie Goreng', 15000], ['Indomie Kuah', 15000]
  ], ['food', 'makanan']),
  ...makeItems('Food & Snack', 'Snack Series', [
    ['French Fries', 15000], ['Sausage', 15000], ['Chicken Nugget', 15000], ['Snack Angkor Series', 25000]
  ], ['snack', 'makanan']),
  ...makeItems('Optional / Tambahan', 'Tambahan', [
    ['Extra Shot Specialty', 6000], ['Milk (Oatside, UHT)', 5000]
  ], ['tambahan', 'extra'])
];

export const GALLERY = [
  ['☕', 'Latte art harian', 'linear-gradient(135deg,#1e2a23,#121a15)', 220],
  ['🫘', 'Biji kopi pilihan', 'linear-gradient(135deg,#26361f,#171f1a)', 160],
  ['🥐', 'Pastry segar', 'linear-gradient(135deg,#1b2a21,#34502a)', 190],
  ['🪴', 'Sudut nyaman', 'linear-gradient(135deg,#2b4a28,#111713)', 250],
  ['🍵', 'Matcha spesial', 'linear-gradient(135deg,#3f6a2c,#171f1a)', 170],
  ['🎶', 'Live music malam', 'linear-gradient(135deg,#171f1a,#456f2e)', 210],
  ['🧋', 'Kopi susu signature', 'linear-gradient(135deg,#1e2a23,#4b7a31)', 180]
];

export const NAV = [
  ['home', 'Home'], ['menu', 'Menu'], ['about', 'Our Story'],
  ['gallery', 'Gallery'], ['location', 'Visit Us'], ['contact', 'Contact']
];

export const rp = n => 'Rp' + n.toLocaleString('id-ID');
export const priceOf = id => MENU.find(m => m.id === id);
