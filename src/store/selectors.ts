import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './index';

export const selectCity = (state: RootState) => state.offers.city;
export const selectOffers = (state: RootState) => state.offers.offers;
export const selectIsOffersLoading = (state: RootState) => state.offers.isOffersLoading;
export const selectHasOffersError = (state: RootState) => state.offers.hasOffersError;
export const selectAuthorizationStatus = (state: RootState) => state.user.authorizationStatus;
export const selectUser = (state: RootState) => state.user.user;
export const selectOfferData = (state: RootState) => state.offer.offerData;
export const selectOfferId = (state: RootState) => state.offer.offerId;
export const selectOfferError = (state: RootState) => state.offer.offerError;

export const selectCityOffers = createSelector(
  [selectCity, selectOffers],
  (city, offers) => offers.filter((offer) => offer.city.name === city),
);

export const selectFavoriteOffers = (state: RootState) => state.favorites.offers;
export const selectFavoritesLoading = (state: RootState) => state.favorites.isLoading;
export const selectFavoritesError = (state: RootState) => state.favorites.hasError;
export const selectPendingFavoriteIds = (state: RootState) => state.favorites.pendingIds;

export const selectFavoriteCount = createSelector(
  [selectFavoriteOffers],
  (offers) => offers.length,
);
