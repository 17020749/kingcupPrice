export interface ProductCategory {
  id: string;
  label: string;
  description?: string;
  icon?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  category: string;
  provider: string;
  productType: string;
  description: string;
  content?: string;
  amountInfo: string;
  rateInfo: string;
  firstLoanAmount: string;
  maxLoanAmount: string;
  ageRange: string;
  termInfo: string;
  eligibility: string;
  affiliateUrl: string;
  officialUrl?: string;
  logoUrl?: string;
  badge?: string;
  pros: string[];
  cons: string[];
  featured: boolean;
  isActive: boolean;
  updatedAt: string;
}

export interface CatalogData {
  schemaVersion: 2;
  categories: ProductCategory[];
  products: Product[];
  updatedAt: string;
}
