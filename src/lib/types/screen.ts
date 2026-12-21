import { Member } from "./member";
import { Order } from "./order";
import { Product } from "./product";

export interface AppRootState {
  homePage: HomePageState;
  productsPage: ProductsPageState;
  ordersPage: OrdersPageState;
}

export interface HomePageState {
  popularDishes: Product[];
  newDishes: Product[];
  topUsers: Member[];
}

export interface ProductsPageState {
  coffeeShop: Member | null;
  chosenProduct: Product | null;
  products: Product[];
  engagementRevision: number;
  engagementDataVersion: number;
  confirmedEngagement: Record<string, {
    like?: { revision: number; sessionVersion: number; productLikes: number; isLiked: boolean };
    view?: { revision: number; productViews: number };
  }>;
}

export interface OrdersPageState {
  pausedOrders: Order[];
  processOrders: Order[];
  finishedOrders: Order[];
}
