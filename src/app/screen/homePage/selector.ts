import { createSelector } from "reselect";
import { AppRootState } from "../../../lib/types/screen";

const selectHomePage = (state: AppRootState) => state.homePage;

export const rethrievePopularDishes = createSelector(selectHomePage, (homePage) => homePage.popularDishes);
export const rethrieveNewDishes = createSelector(selectHomePage, (homePage) => homePage.newDishes);
export const rethrieveTopUsers = createSelector(selectHomePage, (homePage) => homePage.topUsers);
