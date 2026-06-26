const shops = [
    { id: 1, name: 'Sudarshan Family Store', category: 'Sarees', area: 'BVK Iyengar Rd', locality: 'Chickpet', open: true, emoji: '🥻', phone: '+91 80 4113 9590', rating: 4.8, reviews: 200, hours: '10am - 8pm', position: { lat: 12.9704, lng: 77.5748 },
      products: [
        { id: 101, name: 'Kanjeevaram',  price: 1200, emoji: '🥻', category: 'Sarees' },
        { id: 102, name: 'Mysore Silk',  price: 850,  emoji: '💜', category: 'Sarees' },
        { id: 103, name: 'Cotton Saree', price: 450,  emoji: '🧣', category: 'Sarees' },
        { id: 104, name: 'Banarasi',     price: 2400, emoji: '✨', category: 'Sarees' },
      ]},
    { id: 2, name: 'Balepet Bangles', category: 'Bangles', area: 'Balepet', locality: 'Balepet', open: true, emoji: '💍', phone: '+91 80 2228 1100', position: { lat: 12.9712, lng: 77.5768 },
      products: [
        { id: 201, name: 'Glass Set',   price: 180, emoji: '🔮', category: 'Bangles' },
        { id: 202, name: 'Lac Bangles', price: 320, emoji: '💍', category: 'Bangles' },
        { id: 203, name: 'Gold-plated', price: 650, emoji: '✨', category: 'Bangles' },
      ]},
    { id: 3, name: 'Avenue Road Books', category: 'Books', area: 'Avenue Rd', locality: 'Cubbonpet', open: false, emoji: '📚', phone: '+91 80 2286 0000', position: { lat: 12.9688, lng: 77.5775 },
      products: [
        { id: 301, name: 'Textbooks',  price: 60, emoji: '📚', category: 'Books' },
        { id: 302, name: 'Notebooks',  price: 25, emoji: '📝', category: 'Books' },
      ]},
    { id: 4, name: 'Raja Jewellers', category: 'Jewellery', area: 'Nagarathpete', locality: 'Nagarathpete', open: true, emoji: '💎', phone: '+91 80 2224 5678', position: { lat: 12.9695, lng: 77.5742 },
      products: [
        { id: 401, name: 'Gold Chain',  price: 12000, emoji: '📿', category: 'Jewellery' },
        { id: 402, name: 'Silver Ring', price: 800,   emoji: '💍', category: 'Jewellery' },
        { id: 403, name: 'Earrings',    price: 1500,  emoji: '✨', category: 'Jewellery' },
      ]},
    { id: 5, name: 'Thindi Beedi Snacks', category: 'Food', area: 'Nagarathpete', locality: 'Nagarathpete', open: true, emoji: '🍱', phone: '+91 98 4512 3456', position: { lat: 12.9681, lng: 77.5752 },
      products: [
        { id: 501, name: 'Masala Dosa',   price: 60, emoji: '🫓', category: 'Food' },
        { id: 502, name: 'Samosa',        price: 20, emoji: '🥟', category: 'Food' },
        { id: 503, name: 'Filter Coffee', price: 30, emoji: '☕', category: 'Food' },
      ]},
    { id: 6, name: 'Chickpet Silk House', category: 'Sarees', area: 'Chickpet Main', locality: 'Chickpet', open: true, emoji: '🥻', phone: '+91 98 1234 5678', position: { lat: 12.9708, lng: 77.5760 },
      products: [
        { id: 601, name: 'Mysore Silk',    price: 1100, emoji: '🥻', category: 'Sarees' },
        { id: 602, name: 'Printed Cotton', price: 550,  emoji: '🧵', category: 'Sarees' },
      ]},
    { id: 7, name: 'Sulthanpete Stationery', category: 'Books', area: 'Sultanpete', locality: 'Sultanpete', open: false, emoji: '📝', phone: '+91 98 9876 5432', position: { lat: 12.9676, lng: 77.5763 },
      products: [
        { id: 701, name: 'Notebooks',   price: 30, emoji: '📝', category: 'Stationery' },
        { id: 702, name: 'Sketch Pens', price: 45, emoji: '🖊',  category: 'Stationery' },
      ]},
  ];
  
  export default shops;