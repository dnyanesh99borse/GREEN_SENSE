/* ═══════════════════════════════════════════
   GreenSense — Static Data Config
   config/data.js
═══════════════════════════════════════════ */

const TASKS = {
  1: { id: 1, icon: '🌳', name: 'Plant a Tree',         category: 'Biodiversity',       points: 4, description: 'Plant a native sapling in your garden, community park, or school. Trees absorb CO₂ and shelter wildlife.',         impact: 'Absorbs ~21 kg CO₂ per year',            photo: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=700&q=85' },
  2: { id: 2, icon: '🚫', name: 'Avoid Plastic Today',  category: 'Waste Reduction',    points: 2, description: 'Refuse all single-use plastics today. Bring your reusable bag, bottle and refuse plastic straws.',               impact: 'Prevents ~8 plastic items from oceans',  photo: 'https://images.unsplash.com/photo-1564419320461-6870880221ad?w=700&q=85' },
  3: { id: 3, icon: '💡', name: 'Switch Off Lights',    category: 'Energy Saving',      points: 2, description: 'Walk through your home or office and switch off every light and charger not in active use.',                    impact: 'Saves ~0.6 kWh of electricity',          photo: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=700&q=85' },
  4: { id: 4, icon: '🚰', name: 'Save Water',            category: 'Water Conservation', points: 3, description: 'Take a shorter shower, fix a dripping tap, or reuse rinse water. Every drop matters.',                         impact: 'Saves up to 50 litres of fresh water',  photo: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=700&q=85' },
  5: { id: 5, icon: '🚌', name: 'Use Public Transport',  category: 'Low Carbon Travel',  points: 3, description: 'Leave the car home. Ride the bus, train, cycle or walk your commute today.',                                   impact: 'Cuts ~2.5 kg of CO₂ emissions',         photo: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=700&q=85' },
  6: { id: 6, icon: '♻️', name: 'Pick Up Trash',         category: 'Clean Environment',  points: 4, description: 'Spend 15 minutes picking up litter near your home or local park. Keep ecosystems healthy.',                   impact: 'Removes ~500g of waste from nature',    photo: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=700&q=85' }
};

const VOUCHERS = [
  { id: 'phone', icon: '📱', name: 'Phone Recharge',     pointsCost: 10, category: 'telecom',   description: '₹20 mobile recharge on Airtel, Jio or Vi — delivered instantly to your number.',            validDays: 30, photo: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=700&q=85' },
  { id: 'food',  icon: '🍔', name: 'Food Voucher',        pointsCost: 15, category: 'food',      description: '₹50 off on Swiggy or Zomato on orders above ₹149. Delivered to your app wallet.',            validDays: 30, photo: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=700&q=85' },
  { id: 'shop',  icon: '🛍️', name: 'Shopping Discount',   pointsCost: 20, category: 'shopping',  description: '15% off at partner eco-stores and sustainable brands online. Valid for 7 days.',              validDays: 7,  photo: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=700&q=85' },
  { id: 'plant', icon: '🌱', name: 'Free Plant Kit',       pointsCost: 25, category: 'eco',       description: 'Claim a free seed-starter kit with 5 native plant species, delivered to your door.',          validDays: 30, photo: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=700&q=85' }
];

module.exports = { TASKS, VOUCHERS };
