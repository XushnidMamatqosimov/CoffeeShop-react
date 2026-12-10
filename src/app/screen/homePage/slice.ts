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
    setTopUsers: (state, action: PayloadAction<Member[]>) => {
      state.topUsers = action.payload;
    },
  },
});

export const { setPopularDishes, setNewDishes, setTopUsers } = homePageSlice.actions;
const HomePageReducer = homePageSlice.reducer;
export default HomePageReducer;
