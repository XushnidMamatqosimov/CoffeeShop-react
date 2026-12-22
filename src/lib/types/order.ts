import { OrderStatus, OrderType } from "../enums/orderEnum";
import { DemoPayment } from './payment';
import { Product } from "./product";

export interface OrderItem {
  _id: string;
  variantId?: string;
  variantName?: string;
  variantSize?: string;
  variantType?: string;
  variantVolume?: number;
  productName?: string;
  itemQuantity: number;
  itemPrice: number;
  productId: string;
  orderId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  _id: string;
  orderType?: OrderType;
  payments?: DemoPayment[];
  orderTotal: number;
  orderDelivery: number;
  orderStatus: OrderStatus;
  memberId: string;
  createdAt: Date;
  updatedAt: Date;
  /** From aggregations **/
  orderItems: OrderItem[];
  productData: Product[];
}

export interface OrderItemInput {
  itemQuantity: number;
  itemPrice?: number;
  variantId?: string;
  productId: string;
  orderId?: string;
}

export interface OrderCreateInput {
  idempotencyKey: string;
  orderType: OrderType;
  items: OrderItemInput[];
}

export interface OrderInquiry {
  page: number;
  limit: number;
  orderStatus: OrderStatus;
}

export interface OrderUpdateInput {
  orderId: string;
  orderStatus: OrderStatus;
}
