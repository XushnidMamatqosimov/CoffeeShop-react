import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Member } from "../../../lib/types/member";
import { Product } from "../../../lib/types/product";
import { HomePageState } from "../../../lib/types/screen";

const initialState: HomePageState = {
  popularDishes: [],
  newDishes: [],
  topUsers: [],
};

const homePageSlice = createSlice({
  name: "homePage",
  initialState,
  reducers: {
    setPopularDishes: (state, action: PayloadAction<Product[]>) => {
      state.popularDishes = action.payload;
    },
    setNewDishes: (state, action: PayloadAction<Product[]>) => {
      state.newDishes = action.payload;
    },
    updateHomeEngagement: (state, action: PayloadAction<{ productId: string; productLikes: number; isLiked: boolean }>) => {
      for (const product of [...state.popularDishes, ...state.newDishes]) {
        if (product._id === action.payload.productId) { product.productLikes = action.payload.productLikes; product.isLiked = action.payload.isLiked; }
      }
    },
    updateHomeViews: (state, action: PayloadAction<{ productId: string; productViews: number }>) => {
      for (const product of [...state.popularDishes, ...state.newDishes]) {
        if (product._id === action.payload.productId) product.productViews = action.payload.productViews;
      }
    },
    syncHomeEngagement: (state, action: PayloadAction<Product[]>) => {
      const products = new Map(action.payload.map(product => [product._id, product]));
      for (const cached of [...state.popularDishes, ...state.newDishes]) {
        const product = products.get(cached._id);
        if (product) {
          cached.productViews = product.productViews;
          cached.productLikes = product.productLikes;
          cached.isLiked = product.isLiked;
        }
      }
    },
    clearHomePersonalizedLikes: (state) => {
      for (const product of [...state.popularDishes, ...state.newDishes]) product.isLiked = false;
    },
    setTopUsers: (state, action: PayloadAction<Member[]>) => {
      state.topUsers = action.payload;
    },
  },
});

export const { setPopularDishes, setNewDishes, setTopUsers, updateHomeEngagement, updateHomeViews, syncHomeEngagement, clearHomePersonalizedLikes } = homePageSlice.actions;
const HomePageReducer = homePageSlice.reducer;
export default HomePageReducer;
