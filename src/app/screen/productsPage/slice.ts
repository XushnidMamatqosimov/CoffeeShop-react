import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Member } from "../../../lib/types/member";
import { Product } from "../../../lib/types/product";
import { ProductsPageState } from "../../../lib/types/screen";

const initialState: ProductsPageState = {
  coffeeShop: null,
  chosenProduct: null,
  products: [],
  engagementRevision: 0,
  engagementDataVersion: 0,
  confirmedEngagement: {},
};

const productsPageSlice = createSlice({
  name: "productsPage",
  initialState,
  reducers: {
    setCoffeeShop: (state, action: PayloadAction<Member | null>) => {
      state.coffeeShop = action.payload;
    },
    setChosenProduct: (state, action: PayloadAction<Product | null>) => {
      state.chosenProduct = action.payload;
    },
    beginEngagementRead: (state) => { state.engagementRevision += 1; },
    recordFetchedEngagement: (state, action: PayloadAction<{ products: Product[]; startedAt: number; sessionVersion: number }>) => {
      const { products, startedAt, sessionVersion } = action.payload;
      state.engagementDataVersion += 1;
      for (const product of products) {
        const entry = state.confirmedEngagement[product._id] ||= {};
        if (!entry.like || entry.like.sessionVersion !== sessionVersion || entry.like.revision <= startedAt) {
          entry.like = { revision: startedAt, sessionVersion, productLikes: product.productLikes, isLiked: product.isLiked };
        }
        if (!entry.view || entry.view.revision <= startedAt) {
          entry.view = { revision: startedAt, productViews: product.productViews };
        }
        for (const cached of [...state.products, ...(state.chosenProduct ? [state.chosenProduct] : [])]) {
          if (cached._id === product._id) {
            cached.productViews = product.productViews;
            cached.productLikes = product.productLikes;
            cached.isLiked = product.isLiked;
          }
        }
      }
    },
    updateProductEngagement: (state, action: PayloadAction<{ productId: string; productLikes: number; isLiked: boolean; sessionVersion: number }>) => {
      const { productId, productLikes, isLiked, sessionVersion } = action.payload;
      state.engagementRevision += 1;
      state.engagementDataVersion += 1;
      const entry = state.confirmedEngagement[productId] ||= {};
      entry.like = { revision: state.engagementRevision, sessionVersion, productLikes, isLiked };
      const products = [...state.products, ...(state.chosenProduct ? [state.chosenProduct] : [])];
      for (const product of products) if (product._id === action.payload.productId) {
        product.productLikes = action.payload.productLikes;
        product.isLiked = action.payload.isLiked;
      }
    },
    updateProductViews: (state, action: PayloadAction<{ productId: string; productViews: number }>) => {
      state.engagementRevision += 1;
      state.engagementDataVersion += 1;
      const entry = state.confirmedEngagement[action.payload.productId] ||= {};
      entry.view = { revision: state.engagementRevision, productViews: action.payload.productViews };
      for (const product of [...state.products, ...(state.chosenProduct ? [state.chosenProduct] : [])]) {
        if (product._id === action.payload.productId) product.productViews = action.payload.productViews;
      }
    },
    clearPersonalizedLikes: (state) => {
      let changed = false;
      for (const product of [...state.products, ...(state.chosenProduct ? [state.chosenProduct] : [])]) {
        if (product.isLiked) { product.isLiked = false; changed = true; }
      }
      for (const entry of Object.values(state.confirmedEngagement)) {
        if (entry.like) { delete entry.like; changed = true; }
      }
      if (changed) state.engagementDataVersion += 1;
    },
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
    },
  },
});

export const { setCoffeeShop, setChosenProduct, setProducts, beginEngagementRead, recordFetchedEngagement, updateProductEngagement, updateProductViews, clearPersonalizedLikes } = productsPageSlice.actions;
const ProductsPageReducer = productsPageSlice.reducer;
export default ProductsPageReducer;
