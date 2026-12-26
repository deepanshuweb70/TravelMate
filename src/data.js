const imageDimensions = {
  'lake-como': [900, 600], santorini: [900, 1350], kyoto: [900, 601],
  venice: [900, 1365], dolomites: [900, 600], 'beach-escape': [900, 598],
  'cinque-terre': [1063, 1600],
};

export const destinations = [
  { id: 'lake-como', name: 'Lake Como', country: 'Italy', image: '/images/lake-como.webp', price: 849, rating: 4.9, reviews: 128, days: 5, type: 'Nature', coordinates: [45.99, 9.26], description: 'Lakeside villas, mountain views and slow afternoons on the water.', highlights: ['Lakeside villages', 'Private boat ride', 'Villa gardens'] },
  { id: 'santorini', name: 'Santorini', country: 'Greece', image: '/images/santorini.webp', price: 1099, rating: 4.8, reviews: 96, days: 6, type: 'Beach', coordinates: [36.39, 25.46], description: 'Whitewashed villages and brilliant Aegean sunsets await.', highlights: ['Oia sunset', 'Caldera cruise', 'Volcanic beaches'] },
  { id: 'kyoto', name: 'Kyoto', country: 'Japan', image: '/images/kyoto.webp', price: 1249, rating: 4.9, reviews: 154, days: 7, type: 'Culture', coordinates: [35.01, 135.77], description: 'Discover ancient temples, bamboo groves and timeless streets.', highlights: ['Bamboo grove', 'Fushimi Inari', 'Traditional tea'] },
  { id: 'venice', name: 'Venice', country: 'Italy', image: '/images/venice.webp', price: 799, rating: 4.7, reviews: 82, days: 4, type: 'Culture', coordinates: [45.44, 12.32], description: 'Wander winding canals and historic piazzas in the floating city.', highlights: ['Gondola ride', 'St Mark’s Square', 'Island walk'] },
  { id: 'dolomites', name: 'Dolomites', country: 'Italy', image: '/images/dolomites.webp', price: 949, rating: 4.8, reviews: 73, days: 5, type: 'Nature', coordinates: [46.49, 11.35], description: 'Alpine trails and dramatic peaks for an unforgettable mountain escape.', highlights: ['Alpine hike', 'Mountain lakes', 'Cable car'] },
  { id: 'beach-escape', name: 'Maldives', country: 'Maldives', image: '/images/beach.webp', price: 1599, rating: 4.9, reviews: 112, days: 6, type: 'Beach', coordinates: [3.2, 73.22], description: 'Turquoise lagoons and white sand make the perfect island retreat.', highlights: ['Lagoon swim', 'Island cruise', 'Beach sunset'] },
  { id: 'cinque-terre', name: 'Cinque Terre', country: 'Italy', image: '/images/italian-coast.webp', price: 899, rating: 4.9, reviews: 104, days: 5, type: 'Beach', coordinates: [44.13, 9.71], description: 'Colorful coastal villages perched above the Italian Riviera.', highlights: ['Village walk', 'Coastal boat trip', 'Local food tour'] },
].map(destination => ({
  ...destination,
  imageWidth: imageDimensions[destination.id][0],
  imageHeight: imageDimensions[destination.id][1],
}));

export const money = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
