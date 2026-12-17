export interface CardItem {
  _id: string;
  variantId?: string;
  size?: string;
  type?: string;
  quantity: number;
  name: string;
  price: number;
  image: string;
  /** Added after selecting a current product; older persisted entries require reselection. */
  selectionVerified?: boolean;
  stockLimit?: number;
  stockKey?: string;
}
