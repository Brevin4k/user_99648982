export type MilkCategory = string;

export interface MilkBrandInfo {
  id: string;
  name: string;
  tagline: string;
  origin: string;
  description: string;
  badge?: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  description: string;
  phone: string;
  footerText: string;
}

export interface NutritionalFact {
  portion: string; // e.g. "200ml (1 copo)"
  energyKcal: number; // kcal
  carbs: number; // g
  protein: number; // g
  totalFat: number; // g
  saturatedFat: number; // g
  calcium: number; // mg
  calciumDailyPercent: number; // %
  sodium: number; // mg
  lactose: number; // g (0 if zero lactose)
  vitaminD?: string; // mcg or %
}

export interface MilkProduct {
  id: string;
  name: string;
  shortName: string;
  brand: string; // e.g. "Itambé", "Jussara", "Piracanjuba", "Italac", "Tirol", "Parmalat"
  brandId: string;
  tagline: string;
  category: string;
  price: number; // R$
  volume: string; // e.g. "1 Litro", "500g", "1,5 Litro"
  packaging: 'Garrafa de Vidro' | 'Garrafa PET Sustentável' | 'Tetra Pak' | 'Tetra Pak Tetra Top' | 'Pote de Vidro';
  fatPercentage: string; // e.g. "3.5%", "0%", "1.5%", "2.8%"
  badge?: string; // e.g. "Mais Vendido", "Certificado A2A2", "Zero Lactose"
  description: string;
  tasteProfile: string;
  origin: {
    farmName: string;
    location: string;
    breed: string;
    pasteurizationType: string;
  };
  tags: string[];
  bestFor: string[];
  nutrition: NutritionalFact;
  shelfLife: string;
  imageUrl: string;
  isOrganic?: boolean;
  isA2A2?: boolean;
  isLactoseFree?: boolean;
  isPlantBased?: boolean;
  rating: number;
  reviewCount: number;
}

export interface CartItem {
  product: MilkProduct;
  quantity: number;
}

export interface DeletedItemRecord {
  id: string;
  originalId: string;
  type: 'product' | 'brand' | 'media' | 'batch_wipe';
  name: string;
  subtitle?: string;
  deletedAt: string;
  data: any;
  imageUrl?: string;
}

export interface DatabaseBackupInfo {
  version: string;
  createdAt: string;
  productsCount: number;
  brandsCount: number;
  deletedCount: number;
  siteSettings: SiteSettings;
  products: MilkProduct[];
  brands: MilkBrandInfo[];
  trashBin: DeletedItemRecord[];
}

export interface Recipe {
  id: string;
  title: string;
  category: 'Bebidas' | 'Sobremesas' | 'Pratos Salgados' | 'Cafés Especiais';
  timeMinutes: number;
  difficulty: 'Fácil' | 'Médio' | 'Avançado';
  servings: number;
  recommendedMilkId: string;
  recommendedMilkName: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  imageUrl: string;
}

export interface FAQItem {
  question: string;
  answer: string;
  category: 'Qualidade' | 'Saúde' | 'Entrega & Embalagem' | 'B2B';
}
