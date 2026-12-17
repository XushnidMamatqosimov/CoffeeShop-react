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
    setTopUsers: (state, action: PayloadAction<Member[]>) => {
      state.topUsers = action.payload;
    },
  },
});

export const { setPopularDishes, setNewDishes, setTopUsers, updateHomeEngagement } = homePageSlice.actions;
const HomePageReducer = homePageSlice.reducer;
export default HomePageReducer;
