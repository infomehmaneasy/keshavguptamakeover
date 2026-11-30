import type { Service, ServiceCategory } from './services';

export type PortfolioCategory =
  | ServiceCategory
  | 'Cocktail'
  | 'Color Full'
  | 'Bridal Airbrush'
  | 'Celebrity Party';

type PortfolioMedia = { src: string; type: 'image' };

export type PortfolioItem = {
  id: string;
  category: PortfolioCategory;
  title: string;
  caption: string;
  media: PortfolioMedia;
  serviceId: Service['id'];
};

export const portfolioCategories: { id: PortfolioCategory | 'All'; label: string }[] = [
  { id: 'All', label: 'All Looks' },
  { id: 'Engagement', label: 'Engagement' },
  { id: 'Bridal', label: 'Bridal' },
  { id: 'Reception', label: 'Reception' },
  { id: 'Party Glam', label: 'Party Glam' },
  { id: 'Soft Glam', label: 'Soft Glam' },
];

export const portfolioItems: PortfolioItem[] = [
  { id: 'bridal-red', category: 'Bridal', title: 'Classic Bridal Red', caption: 'Traditional red bridal glamour with statement jewellery.', media: { src: '/makeup/mk1.JPG', type: 'image' }, serviceId: 'bridal-makeup' },
  { id: 'soft-rose', category: 'Soft Glam', title: 'Soft Rose Glam', caption: 'A romantic rose-toned finish with elegant curls.', media: { src: '/makeup/mk2.JPG', type: 'image' }, serviceId: 'special-occasion-makeup' },
  { id: 'pastel-party', category: 'Party Glam', title: 'Pastel Party Glow', caption: 'Pastel couture styling paired with luminous eye makeup.', media: { src: '/makeup/mk3.JPG', type: 'image' }, serviceId: 'party-makeup' },
  { id: 'pink-editorial', category: 'Soft Glam', title: 'Pink Editorial', caption: 'Precise pink tones, crystal detail, and polished skin.', media: { src: '/makeup/mk4.JPG', type: 'image' }, serviceId: 'special-occasion-makeup' },
  { id: 'modern-contour', category: 'Party Glam', title: 'Modern Party Contour', caption: 'Defined contour and statement liner for an evening look.', media: { src: '/makeup/mk5.JPG', type: 'image' }, serviceId: 'party-makeup' },
  { id: 'colour-celebration', category: 'Engagement', title: 'Colourful Celebration', caption: 'Bright couture makeup balanced with delicate embellishment.', media: { src: '/makeup/mk6.JPG', type: 'image' }, serviceId: 'engagement-makeup' },
  { id: 'refined-bridal', category: 'Bridal', title: 'Refined Bridal Makeup', caption: 'A warm, polished bridal look with softly sculpted eyes.', media: { src: '/makeup/mk7.JPG', type: 'image' }, serviceId: 'bridal-makeup' },
  { id: 'green-traditional', category: 'Engagement', title: 'Traditional Green Detail', caption: 'Pearlescent makeup framed by rich green jewellery.', media: { src: '/makeup/mk8.JPG', type: 'image' }, serviceId: 'engagement-makeup' },
  { id: 'rajputana-regal', category: 'Reception', title: 'Regal Reception', caption: 'Deep red tones and dramatic jewellery for a reception-ready look.', media: { src: '/makeup/mk9.JPG', type: 'image' }, serviceId: 'reception-makeup' },
  { id: 'silver-bridal', category: 'Reception', title: 'Silver Gown Glam', caption: 'Silver couture makeup with soft metallic eye definition.', media: { src: '/makeup/mk10.JPG', type: 'image' }, serviceId: 'reception-makeup' },
  { id: 'lehenga-editorial', category: 'Reception', title: 'Lehenga Editorial', caption: 'Strong evening makeup suited to bold lehenga details.', media: { src: '/makeup/mk11.JPG', type: 'image' }, serviceId: 'reception-makeup' },
  { id: 'glitter-reception', category: 'Reception', title: 'Glitter Reception Look', caption: 'Sparkling white couture paired with sculpted party makeup.', media: { src: '/makeup/mk12.JPG', type: 'image' }, serviceId: 'reception-makeup' },
  { id: 'royal-hairstyle', category: 'Bridal', title: 'Royal Hairstyling', caption: 'Intricate royal blue styling with a dramatic curled finish.', media: { src: '/makeup/mk13.JPG', type: 'image' }, serviceId: 'hair-styling-draping' },
  { id: 'blue-couture', category: 'Party Glam', title: 'Blue Couture Glam', caption: 'Cool blue couture with luminous, camera-ready makeup.', media: { src: '/makeup/mk14.JPG', type: 'image' }, serviceId: 'party-makeup' },
  { id: 'bow-hairstyle', category: 'Soft Glam', title: 'Statement Hair Bow', caption: 'A polished side bow and soft waves for a playful occasion.', media: { src: '/makeup/mk15.JPG', type: 'image' }, serviceId: 'hair-styling-draping' },
  { id: 'floral-bridal', category: 'Bridal', title: 'Floral Bridal Styling', caption: 'Ornate lehenga styling completed with romantic curls.', media: { src: '/makeup/mk16.JPG', type: 'image' }, serviceId: 'bridal-makeup' },
];
