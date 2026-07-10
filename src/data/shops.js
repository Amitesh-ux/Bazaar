// shops.js
const shops = [
  { 
    id: 1, 
    name: 'Demo Shop - Chickpet', 
    category: 'Sarees', 
    area: 'Chickpet',
    locality: 'Chickpet Main Road', 
    open: true, 
    emoji: '🥻', 
    phone: '+91 80 4113 9590', 
    rating: 4.8, 
    reviews: 200, 
    hours: '10am - 8pm', 
    position: { lat: 12.9704, lng: 77.5748 },
    products: [
      { id: 101, name: 'Kanjeevaram',  price: 1200, emoji: '🥻', category: 'Sarees' },
      { id: 102, name: 'Mysore Silk',  price: 850,  emoji: '💜', category: 'Sarees' },
      { id: 103, name: 'Cotton Saree', price: 450,  emoji: '🧣', category: 'Sarees' },
      { id: 104, name: 'Banarasi',     price: 2400, emoji: '✨', category: 'Sarees' },
    ]
  },
  { 
    id: 2, 
    name: 'Demo Shop - Balepet', 
    category: 'Bangles', 
    area: 'Balepet',
    locality: 'Balepet Main Road', 
    open: true, 
    emoji: '💍', 
    phone: '+91 80 2228 1100', 
    rating: 4.5,
    reviews: 150,
    hours: '10am - 8pm',
    position: { lat: 12.9712, lng: 77.5768 },
    products: [
      { id: 201, name: 'Glass Set',   price: 180, emoji: '🔮', category: 'Bangles' },
      { id: 202, name: 'Lac Bangles', price: 320, emoji: '💍', category: 'Bangles' },
      { id: 203, name: 'Gold-plated', price: 650, emoji: '✨', category: 'Bangles' },
    ]
  },
  { 
    id: 3, 
    name: 'Demo Shop - Nagarathpete', 
    category: 'Jewellery', 
    area: 'Nagarathpete',
    locality: 'Nagarathpete Main Road', 
    open: true, 
    emoji: '💎', 
    phone: '+91 80 2224 5678', 
    rating: 4.7,
    reviews: 180,
    hours: '10am - 8pm',
    position: { lat: 12.9695, lng: 77.5742 },
    products: [
      { id: 401, name: 'Gold Chain',  price: 12000, emoji: '📿', category: 'Jewellery' },
      { id: 402, name: 'Silver Ring', price: 800,   emoji: '💍', category: 'Jewellery' },
      { id: 403, name: 'Earrings',    price: 1500,  emoji: '✨', category: 'Jewellery' },
    ]
  },
  { 
    id: 4, 
    name: 'Demo Shop - KR Market', 
    category: 'Food', 
    area: 'KR Market',
    locality: 'KR Market Main Road', 
    open: true, 
    emoji: '🍱', 
    phone: '+91 98 4512 3456', 
    rating: 4.3,
    reviews: 120,
    hours: '10am - 8pm',
    position: { lat: 12.9681, lng: 77.5752 },
    products: [
      { id: 501, name: 'Masala Dosa',   price: 60, emoji: '🫓', category: 'Food' },
      { id: 502, name: 'Samosa',        price: 20, emoji: '🥟', category: 'Food' },
      { id: 503, name: 'Filter Coffee', price: 30, emoji: '☕', category: 'Food' },
    ]
  },
  { 
    id: 5, 
    name: 'Demo Shop - Sultanpete', 
    category: 'Stationery', 
    area: 'Sultanpete',
    locality: 'Sultanpete Main Road', 
    open: false,  // Closed for variety
    emoji: '📝', 
    phone: '+91 98 9876 5432', 
    rating: 4.0,
    reviews: 80,
    hours: '10am - 6pm',
    position: { lat: 12.9676, lng: 77.5763 },
    products: [
      { id: 701, name: 'Notebooks',   price: 30, emoji: '📝', category: 'Stationery' },
      { id: 702, name: 'Sketch Pens', price: 45, emoji: '🖊',  category: 'Stationery' },
    ]
  },
  // Demo shop for Kumbarpet (currently has no shops)
  // Demo shop for Akkipet (currently has no shops)
];

export default shops;