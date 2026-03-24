export interface Product {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  sku?: string;
  category: string;
  priceHT: number;
  priceTTC?: number;
  vatRate: number;
  margin?: number;
  quantity?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Supplier {
  id: string;
  tenantId: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  siret?: string;
  category: string;
  paymentTermsDays?: number;
  paymentMethods?: string;
  evaluationScore?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductDto {
  name: string;
  description?: string;
  sku?: string;
  category: string;
  priceHT: number;
  priceTTC?: number;
  vatRate: number;
  margin?: number;
  quantity?: number;
}

export interface UpdateProductDto extends Partial<CreateProductDto> {
  isActive?: boolean;
}

export interface CreateSupplierDto {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  siret?: string;
  category: string;
  paymentTermsDays?: number;
  paymentMethods?: string;
}

export interface UpdateSupplierDto extends Partial<CreateSupplierDto> {
  evaluationScore?: number;
  isActive?: boolean;
}
