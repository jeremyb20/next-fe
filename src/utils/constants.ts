export type UserRole = 'admin' | 'veterinarian' | 'groomer' | 'user';

const LEGACY_ROLE_MAP: Record<number, UserRole> = {
  0: 'admin',
  1: 'veterinarian',
  2: 'groomer',
  3: 'user',
};

const VALID_ROLES: UserRole[] = ['admin', 'veterinarian', 'groomer', 'user'];

export const normalizeUserRole = (role: unknown): UserRole => {
  if (typeof role === 'number') {
    return LEGACY_ROLE_MAP[role] ?? 'user';
  }

  if (typeof role === 'string') {
    if (role === 'client') return 'user';
    if ((VALID_ROLES as string[]).includes(role)) return role as UserRole;
  }

  return 'user';
};

export const getUserRoleFromState = (userState: number | string): UserRole =>
  normalizeUserRole(userState);

export const getUserStatusFromState = (userState: number): string => {
  const roleMap: { [key: number]: string } = {
    0: 'active',
    1: 'pending',
    2: 'banned',
    3: 'rejected',
  };

  return roleMap[userState] || 'active'; // Valor por defecto 'user' si no encuentra el estado
};

export const openLink = (linkRedirect: string) => {
  window.open(linkRedirect, '_blank');
};

export const parseWeight = (weightString: string | undefined) => {
  if (!weightString) return { value: '', unit: 'kg' };

  const match = weightString.match(/^([\d.]+)\s*(kg|lb)?$/i);
  if (match) {
    return {
      value: match[1],
      unit: (match[2]?.toLowerCase() as 'kg' | 'lb') || 'kg',
    };
  }
  return { value: '', unit: 'kg' };
};

export const BreedDogsOptions = [
  { label: 'Choose breed', value: '' },
  { label: 'Criollo', value: 'criollo_perro' },
  { label: 'Labrador Retriever', value: 'labrador_retriever' },
  { label: 'Pastor Alemán', value: 'pastor_aleman' },
  { label: 'Golden Retriever', value: 'golden_retriever' },
  { label: 'Bulldog Francés', value: 'bulldog_frances' },
  { label: 'Bulldog Inglés', value: 'bulldog_ingles' },
  { label: 'Beagle', value: 'beagle' },
  { label: 'Poodle', value: 'poodle' },
  { label: 'French Poodle', value: 'French_poodle' },
  { label: 'Chow Chow', value: 'chow_chow' },
  { label: 'Rottweiler', value: 'rottweiler' },
  { label: 'Yorkshire Terrier', value: 'yorkshire_terrier' },
  { label: 'Boxer', value: 'boxer' },
  { label: 'Dachshund', value: 'dachshund' },
  { label: 'Siberian Husky', value: 'siberian_husky' },
  { label: 'Doberman Pinscher', value: 'doberman_pinscher' },
  { label: 'Gran Danés', value: 'gran_danes' },
  { label: 'Border Collie', value: 'border_collie' },
  { label: 'Chihuahua', value: 'chihuahua' },
  { label: 'Shih Tzu', value: 'shih_tzu' },
  { label: 'Boston Terrier', value: 'boston_terrier' },
  { label: 'Pembroke Welsh Corgi', value: 'pembroke_welsh_corgi' },
  { label: 'Australian Shepherd', value: 'australian_shepherd' },
  { label: 'Cocker Spaniel', value: 'cocker_spaniel' },
  { label: 'Pug', value: 'pug' },
  { label: 'Husky Siberiano', value: 'husky_siberiano' },
  { label: 'Akita', value: 'akita' },
  { label: 'San Bernardo', value: 'san_bernardo' },
  { label: 'Maltés', value: 'maltes' },
  { label: 'Basset Hound', value: 'basset_hound' },
  { label: 'Mastín', value: 'mastin' },
  { label: 'Pastor Australiano', value: 'pastor_australiano' },
  { label: 'Schnauzer', value: 'schnauzer' },
  { label: 'Weimaraner', value: 'weimaraner' },
  { label: 'Carlino', value: 'carlino' },
  { label: 'Bichón Frisé', value: 'bichon_frise' },
  { label: 'Bull Terrier', value: 'bull_terrier' },
  { label: 'Pastor Belga', value: 'pastor_belga' },
  { label: 'Shar Pei', value: 'shar_pei' },
  { label: 'Setter Irlandés', value: 'setter_irlandes' },
  { label: 'Bloodhound', value: 'bloodhound' },
  { label: 'Terranova', value: 'terranova' },
  { label: 'Galgo', value: 'galgo' },
  { label: 'Samoyedo', value: 'samoyedo' },
  { label: 'Pomerania', value: 'pomerania' },
  { label: 'Caniche', value: 'caniche' },
  { label: 'Pastor de Shetland', value: 'pastor_de_shetland' },
  {
    label: 'West Highland White Terrier',
    value: 'west_highland_white_terrier',
  },
  { label: 'Jack Russell Terrier', value: 'jack_russell_terrier' },
];

export const BreedCatsOptions = [
  { label: 'Criollo', value: 'criollo_gato' },
  { label: 'Siamés', value: 'siames' },
  { label: 'Persa', value: 'persa' },
  { label: 'Maine Coon', value: 'maine_coon' },
  { label: 'Bengalí', value: 'bengali' },
  { label: 'Ragdoll', value: 'ragdoll' },
  { label: 'British Shorthair', value: 'british_shorthair' },
  { label: 'Sphynx', value: 'sphynx' },
  { label: 'Abisinio', value: 'abisinio' },
  { label: 'Birmano', value: 'birmano' },
  { label: 'Azul Ruso', value: 'azul_ruso' },
  { label: 'Noruego del Bosque', value: 'noruego_del_bosque' },
  { label: 'Scottish Fold', value: 'scottish_fold' },
  { label: 'Exótico de Pelo Corto', value: 'exotico_de_pelo_corto' },
  { label: 'Angora Turco', value: 'angora_turco' },
  { label: 'Siberiano', value: 'siberiano' },
  { label: 'Bombay', value: 'bombay' },
  { label: 'Oriental', value: 'oriental' },
  { label: 'Tonkinés', value: 'tonkines' },
  { label: 'Himalayo', value: 'himalayo' },
  { label: 'Manx', value: 'manx' },
  { label: 'Cornish Rex', value: 'cornish_rex' },
  { label: 'Devon Rex', value: 'devon_rex' },
  { label: 'American Shorthair', value: 'american_shorthair' },
  { label: 'Burmés', value: 'burmes' },
  { label: 'Chartreux', value: 'chartreux' },
  { label: 'Selkirk Rex', value: 'selkirk_rex' },
  { label: 'Singapura', value: 'singapura' },
  { label: 'Somali', value: 'somali' },
  { label: 'Peterbald', value: 'peterbald' },
  { label: 'Bobtail Japonés', value: 'bobtail_japones' },
  { label: 'Korat', value: 'korat' },
  { label: 'LaPerm', value: 'laperm' },
  { label: 'Munchkin', value: 'munchkin' },
  { label: 'Ocicat', value: 'ocicat' },
  { label: 'Pixie-bob', value: 'pixie_bob' },
  { label: 'Savannah', value: 'savannah' },
  { label: 'Snowshoe', value: 'snowshoe' },
  { label: 'Toyger', value: 'toyger' },
];

// export const BreedOptions = [...BreedDogsOptions, ...BreedCatsOptions];
export const groupedOptions = [
  {
    group: 'dog',
    options: BreedDogsOptions,
  },
  {
    group: 'cat',
    options: BreedCatsOptions,
  },
];

export const BreedOptions = {
  perros: BreedDogsOptions,
  gatos: BreedCatsOptions,
  todos: [...BreedDogsOptions, ...BreedCatsOptions],
};

export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'unknown', label: 'Unknown' },
];

// Opciones para los selects
export const PET_STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'lost', label: 'Lost' },
  { value: 'deceased', label: 'Deceased' },
];

export const inventoryStatusOptions = [
  { value: 'in_stock', label: 'In Stock' },
  { value: 'out_of_stock', label: 'Out of Stock' },
  { value: 'low_stock', label: 'Low Stock' },
];

export const LANGUAGE_NORMALIZATION_MAP: Record<string, string> = {
  // Inglés (en)
  'en-US': 'en',
  'en-GB': 'en',
  'en-CA': 'en',
  'en-AU': 'en',
  'en-NZ': 'en',
  'en-IE': 'en',
  'en-IN': 'en',
  'en-SG': 'en',
  'en-ZA': 'en',

  // Español (es)
  'es-ES': 'es',
  'es-CR': 'es',
  'es-MX': 'es',
  'es-AR': 'es',
  'es-CO': 'es',
  'es-PE': 'es',
  'es-VE': 'es',
  'es-CL': 'es',
  'es-EC': 'es',
  'es-GT': 'es',
  'es-CU': 'es',
  'es-DO': 'es',
  'es-BO': 'es',
  'es-HN': 'es',
  'es-PY': 'es',
  'es-SV': 'es',
  'es-NI': 'es',
  'es-UY': 'es',
  'es-PA': 'es',
  'es-PR': 'es',

  // Idiomas fuera de soporte (fr, zh, ar, vi) → español (idioma por defecto)
  'fr-FR': 'es',
  'fr-CA': 'es',
  'fr-BE': 'es',
  'fr-CH': 'es',
  'fr-LU': 'es',
  'fr-MC': 'es',
  'fr-DZ': 'es',
  'fr-MA': 'es',
  'fr-TN': 'es',
  'zh-CN': 'es',
  'zh-Hans': 'es',
  'zh-Hans-CN': 'es',
  'zh-SG': 'es',
  'ar-SA': 'es',
  'ar-AE': 'es',
  'ar-EG': 'es',
  'ar-DZ': 'es',
  'ar-MA': 'es',
  'ar-IQ': 'es',
  'ar-SY': 'es',
  'ar-TN': 'es',
  'ar-JO': 'es',
  'ar-LB': 'es',
  'ar-KW': 'es',
  'ar-OM': 'es',
  'ar-QA': 'es',
  'ar-BH': 'es',
  'ar-YE': 'es',
  'ar-SD': 'es',
  'ar-LY': 'es',
  'vi-VN': 'es',
};

export function getSortByField(sortValue: string): string {
  switch (sortValue) {
    case 'priceAsc':
    case 'priceDesc':
      return 'price';
    case 'newest':
      return 'createdAt';
    case 'featured':
      return 'totalSold';
    default:
      return 'createdAt';
  }
}

export function getSortOrder(sortValue: string): 'asc' | 'desc' {
  switch (sortValue) {
    case 'priceAsc':
      return 'asc';
    case 'priceDesc':
    case 'newest':
    case 'featured':
      return 'desc';
    default:
      return 'desc';
  }
}

// Determinar color según nivel de seguridad
export const getSecurityColor = (percentage: number) => {
  if (percentage >= 80) return '#4caf50';
  if (percentage >= 50) return '#ff9800';
  return '#f44336';
};

// Determinar texto del nivel
export const getSecurityLevelText = (
  percentage: number,
  t: (key: string) => string
) => {
  if (percentage >= 80) return t('High Security');
  if (percentage >= 50) return t('Medium Security');
  return t('Low Security');
};

export const isUpcoming = (dateString: string) => {
  const date = new Date(dateString);
  const today = new Date();
  const next30Days = new Date();
  next30Days.setDate(today.getDate() + 30);
  return date >= today && date <= next30Days;
};

export const isOverdue = (dateString: string) =>
  new Date(dateString) < new Date();

export const getDateColor = (dateString: string) => {
  if (isOverdue(dateString)) return 'error.main';
  if (isUpcoming(dateString)) return 'warning.main';
  return 'inherit';
};

export const getDaysLabel = (
  days: number,
  t: (key: string, params?: Record<string, unknown>) => string
) => {
  if (days === 0) return t('Today');
  if (days === 1) return t('Tomorrow');
  return t('in {{days}} days', { days });
};

export const getDaysUntil = (dateString: string) => {
  const date = new Date(dateString);
  const today = new Date();
  const diffTime = date.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 3600 * 24));
  return diffDays;
};

export const getProgressBarColor = (days: number, notifDays: number) => {
  if (days > notifDays) return 'info.main';
  if (days <= 3) return 'error.main';
  return 'warning.main';
};

export const getTranslationKey = (status: string): string => {
  const statusMap: Record<string, string> = {
    active: 'Active',
    inactive: 'Inactive',
    lost: 'Lost',
    deceased: 'Deceased',
  };
  return statusMap[status] || status;
};

export const isBirthday = (birthDate?: string) => {
  if (!birthDate) return false;
  const today = new Date();
  const birth = new Date(birthDate);
  return (
    today.getMonth() === birth.getMonth() && today.getDate() === birth.getDate()
  );
};
