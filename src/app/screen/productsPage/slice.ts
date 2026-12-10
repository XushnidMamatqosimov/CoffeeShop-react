import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Member } from "../../../lib/types/member";
import { Product } from "../../../lib/types/product";
import { ProductsPageState } from "../../../lib/types/screen";

const initialState: ProductsPageState = {
  coffeeShop: null,
  chosenProduct: null,
  products: [],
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
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
    },
  },
});

export const { setCoffeeShop, setChosenProduct, setProducts } = productsPageSlice.actions;
const ProductsPageReducer = productsPageSlice.reducer;
export default ProductsPageReducer;
