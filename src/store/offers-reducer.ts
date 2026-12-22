import { createReducer } from '@reduxjs/toolkit';
import { CITIES, CityName } from '../const';
import { Offer } from '../types/offer';
import { changeCity } from './action';
import { fetchOffers, toggleFavorite } from './api-actions';

type OffersState = {
  city: CityName;
  offers: Offer[];
  isOffersLoading: boolean;
  hasOffersError: boolean;
};

const INITIAL_STATE: OffersState = {
  city: CITIES[0],
  offers: [],
  isOffersLoading: true,
  hasOffersError: false,
};

export const offersReducer = createReducer(INITIAL_STATE, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(fetchOffers.pending, (state) => {
      state.isOffersLoading = true;
      state.hasOffersError = false;
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      state.offers = action.payload;
      state.isOffersLoading = false;
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.isOffersLoading = false;
      state.hasOffersError = true;
    })
    .addCase(toggleFavorite.fulfilled, (state, action) => {
      const offer = state.offers.find((item) => item.id === action.payload.id);
      if (offer) {
        offer.isFavorite = action.payload.isFavorite;
      }
    });
});
