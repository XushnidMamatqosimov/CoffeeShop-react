import { ProductCollection, ProductSize, ProductStatus, ProductType } from '../enums/productEnum';

export interface ProductVariant {
  _id: string;
  variantName: string;
  variantSize?: ProductSize | string | null;
  variantType?: ProductType | string | null;
  variantVolume?: number | null;
  variantPrice: number;
  variantPriceOverride?: number | null;
  variantCount?: number | null;
  variantAvailable: boolean;
}
export interface Product {
  _id: string;
  productStatus: ProductStatus;
  productCollection: ProductCollection | string;
  productName: string;
  productPrice: number;
  productCount: number;
  productSize: ProductSize | string;
  productVolume?: number;
  productDesc?: string | null;
  productImages: string[];
  productVariants?: ProductVariant[];
  productInventoryMode?: 'SHARED' | null;
  productBasePrice?: number | null;
  availableSizes?: ProductSize[];
  availableTypes?: ProductType[];
  productViews: number;
  productLikes: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface ProductInquiry { order: string; limit: number; page: number; productCollection?: ProductCollection; search?: string }
