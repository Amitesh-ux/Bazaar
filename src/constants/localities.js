// constants/localities.js
export const LOCALITIES = [
  // === CHICKPET AREA (Market District) ===
  {
    id: 'chickpet',
    name: 'Chickpet',
    area: 'Chickpet',
    position: { lat: 12.9734, lng: 77.6072 },
    description: 'Main market area - Silk and sarees',
    zone: 'Chickpet'
  },
  {
    id: 'balepet',
    name: 'Balepet',
    area: 'Balepet',
    position: { lat: 12.9730, lng: 77.6090 },
    description: 'Bangles and accessories market',
    zone: 'Chickpet'
  },
  {
    id: 'nagarathpete',
    name: 'Nagarathpete',
    area: 'Nagarathpete',
    position: { lat: 12.9725, lng: 77.6065 },
    description: 'Gold and silver jewelry market',
    zone: 'Chickpet'
  },
  {
    id: 'sultanpete',
    name: 'Sultanpete',
    area: 'Sultanpete',
    position: { lat: 12.9748, lng: 77.6085 },
    description: 'Stationery and books market',
    zone: 'Chickpet'
  },
  {
    id: 'kr-market',
    name: 'KR Market',
    area: 'KR Market',
    position: { lat: 12.9660, lng: 77.6040 },
    description: 'Famous fruit and flower market',
    zone: 'Chickpet'
  },
  {
    id: 'kumbarpet',
    name: 'Kumbarpet',
    area: 'Kumbarpet',
    position: { lat: 12.9750, lng: 77.6055 },
    description: 'Pottery and utensils market',
    zone: 'Chickpet'
  },
  {
    id: 'akkipet',
    name: 'Akkipet',
    area: 'Akkipet',
    position: { lat: 12.9745, lng: 77.6078 },
    description: 'Grocery and provisions market',
    zone: 'Chickpet'
  },

  // === HERITAGE ZONES ===
  {
    id: 'jayanagar',
    name: 'Jayanagar',
    area: 'Jayanagar',
    position: { lat: 12.9304, lng: 77.5838 },
    description: 'Heritage residential and shopping district',
    zone: 'South Bengaluru'
  },
  {
    id: 'malleswaram',
    name: 'Malleswaram',
    area: 'Malleswaram',
    position: { lat: 13.0034, lng: 77.5700 },
    description: 'Heritage residential and shopping district',
    zone: 'North Bengaluru'
  },
  {
    id: 'basavanagudi',
    name: 'Basavanagudi',
    area: 'Basavanagudi',
    position: { lat: 12.9410, lng: 77.5727 },
    description: 'Heritage residential district with temples and markets',
    zone: 'South Bengaluru'
  },

  // === TRENDY NEIGHBORHOODS ===
  {
    id: 'indiranagar',
    name: 'Indiranagar',
    area: 'Indiranagar',
    position: { lat: 12.9784, lng: 77.6408 },
    description: 'Trendy neighborhood with cafes and boutiques',
    zone: 'East Bengaluru'
  },
  {
    id: 'koramangala',
    name: 'Koramangala',
    area: 'Koramangala',
    position: { lat: 12.9360, lng: 77.6259 },
    description: 'Trendy neighborhood with restaurants and tech offices',
    zone: 'South Bengaluru'
  },

  // === TECH HUBS ===
  {
    id: 'whitefield',
    name: 'Whitefield',
    area: 'Whitefield',
    position: { lat: 12.9698, lng: 77.7500 },
    description: 'Major tech hub with IT parks and residential areas',
    zone: 'East Bengaluru'
  },
  {
    id: 'electronic-city',
    name: 'Electronic City',
    area: 'Electronic City',
    position: { lat: 12.8399, lng: 77.6790 },
    description: 'Major tech hub with IT companies and residential areas',
    zone: 'South Bengaluru'
  },
  {
    id: 'bellandur',
    name: 'Bellandur',
    area: 'Bellandur',
    position: { lat: 12.9259, lng: 77.6785 },
    description: 'Tech hub with office parks and residential areas',
    zone: 'East Bengaluru'
  },

  // === MODERN EXPANSIONS ===
  {
    id: 'hsr-layout',
    name: 'HSR Layout',
    area: 'HSR Layout',
    position: { lat: 12.9116, lng: 77.6446 },
    description: 'Modern residential and commercial layout',
    zone: 'South Bengaluru'
  },
  {
    id: 'sarjapur-road',
    name: 'Sarjapur Road',
    area: 'Sarjapur Road',
    position: { lat: 12.8957, lng: 77.6734 },
    description: 'Modern residential and tech corridor',
    zone: 'East Bengaluru'
  },
  {
    id: 'hebbal',
    name: 'Hebbal',
    area: 'Hebbal',
    position: { lat: 13.0359, lng: 77.5970 },
    description: 'Modern residential and commercial area near airport',
    zone: 'North Bengaluru'
  }
];

// Helper function to get all locality names
export const getLocalityNames = () => LOCALITIES.map(l => l.area);

// Helper to get a locality by name
export const getLocalityByName = (name) => 
  LOCALITIES.find(l => l.area === name);

// Helper to get localities by zone
export const getLocalitiesByZone = (zone) => 
  LOCALITIES.filter(l => l.zone === zone);

// Helper to get localities with shops (for reference)
export const getLocalitiesWithShops = (shops) => {
  return LOCALITIES.map(locality => ({
    ...locality,
    shopCount: shops.filter(s => s.area === locality.area).length,
    shops: shops.filter(s => s.area === locality.area)
  }));
};

// Get all zones
export const getZones = () => {
  const zones = [...new Set(LOCALITIES.map(l => l.zone))];
  return zones;
};