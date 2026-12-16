// ----------------------------------------------------------------------

export const PRODUCT_GENDER_OPTIONS = [
  { label: 'Dog', value: 'Dog' },
  { label: 'Cat', value: 'Cat' },
  { label: 'Bird', value: 'Bird' },
  { label: 'Rabbit', value: 'Rabbit' },
  { label: 'Fish', value: 'Fish' },
  { label: 'Reptile', value: 'Reptile' },
  { label: 'All pets', value: 'All pets' },
];

export const PRODUCT_CATEGORY_OPTIONS = [
  'ID Tags & Plaques',
  'Collars & Harnesses',
  'Toys',
  'Food & Nutrition',
  'Grooming & Hygiene',
  'Apparel & Accessories',
];

export const PRODUCT_RATING_OPTIONS = [
  'up4Star',
  'up3Star',
  'up2Star',
  'up1Star',
];

export const PRODUCT_COLOR_OPTIONS = [
  '#00AB55',
  '#000000',
  '#FFFFFF',
  '#FFC0CB',
  '#FF4842',
  '#1890FF',
  '#94D82D',
  '#FFC107',
];

export const PRODUCT_COLOR_NAME_OPTIONS = [
  { value: '#FF4842', label: 'Red' }, // Rojo coral
  { value: '#1890FF', label: 'Blue' }, // Azul
  { value: '#00AB55', label: 'Green' }, // Verde esmeralda
  { value: '#FFC107', label: 'Yellow' }, // Amarillo ámbar
  { value: '#FFC0CB', label: 'Pink' }, // Rosa (en lugar de Violet)
  { value: '#94D82D', label: 'Lime' }, // Verde lima (en lugar de Cyan)
  { value: '#000000', label: 'Black' }, // Negro
  { value: '#FFFFFF', label: 'White' }, // Blanco
];

export const PRODUCT_SIZE_OPTIONS = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
  { value: 'xlarge', label: 'X-Large' },
  // { value: '7', label: '7' },
  // { value: '8', label: '8' },
  // { value: '8.5', label: '8.5' },
  // { value: '9', label: '9' },
  // { value: '9.5', label: '9.5' },
  // { value: '10', label: '10' },
  // { value: '10.5', label: '10.5' },
  // { value: '11', label: '11' },
  // { value: '11.5', label: '11.5' },
  // { value: '12', label: '12' },
  // { value: '13', label: '13' },
];

export const PRODUCT_STOCK_OPTIONS = [
  { value: 'in stock', label: 'In stock' },
  { value: 'low stock', label: 'Low stock' },
  { value: 'out of stock', label: 'Out of stock' },
];

export const PRODUCT_PUBLISH_OPTIONS = [
  {
    value: 'published',
    label: 'Published',
  },
  {
    value: 'draft',
    label: 'Draft',
  },
];

export const PRODUCT_SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'priceDesc', label: 'Price: High - Low' },
  { value: 'priceAsc', label: 'Price: Low - High' },
];

export const PRODUCT_CATEGORY_GROUP_OPTIONS = [
  {
    group: 'ID Tags & Plaques',
    classify: [
      'Custom with photo',
      'Laser engraved',
      'Stainless steel',
      'With hinge',
      'For dogs',
      'For cats',
      'For birds',
      'Smart / GPS',
    ],
  },
  {
    group: 'Collars & Harnesses',
    classify: [
      'Collars with tag ring',
      'Adjustable harnesses',
      'Reflective collars',
      'Puppy collars',
      'No-pull harnesses',
    ],
  },
  {
    group: 'Toys',
    classify: ['Chew toys', 'Interactive', 'Feathers & balls', 'Food puzzles'],
  },
  {
    group: 'Food & Nutrition',
    classify: ['Dry food', 'Wet food', 'Snacks & treats', 'Supplements'],
  },
  {
    group: 'Grooming & Hygiene',
    classify: ['Brushes', 'Shampoos', 'Nail clippers', 'Waste bags'],
  },
  {
    group: 'Apparel & Accessories',
    classify: ['Vests', 'Pajamas', 'Shoes', 'Bandanas'],
  },
];

export const PRODUCT_CHECKOUT_STEPS = ['Cart', 'Billing & address', 'Payment'];
