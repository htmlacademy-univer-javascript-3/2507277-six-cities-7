import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './index';

export const selectCity = (state: RootState) => state.city;
export const selectOffers = (state: RootState) => state.offers;
export const selectIsOffersLoading = (state: RootState) => state.isOffersLoading;
export const selectHasOffersError = (state: RootState) => state.hasOffersError;
export const selectAuthorizationStatus = (state: RootState) => state.authorizationStatus;
export const selectUser = (state: RootState) => state.user;
export const selectOfferData = (state: RootState) => state.offerData;
export const selectOfferId = (state: RootState) => state.offerId;
export const selectOfferError = (state: RootState) => state.offerError;

export const selectCityOffers = createSelector(
  [selectCity, selectOffers],
  (city, offers) => offers.filter((offer) => offer.city.name === city),
);
