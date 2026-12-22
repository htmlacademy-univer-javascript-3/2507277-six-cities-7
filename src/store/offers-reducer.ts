import { createReducer } from '@reduxjs/toolkit';
import { CityName } from '../const';
import { Offer } from '../types/offer';
import { changeCity, setOffers } from './action';
import { fetchOffers, toggleFavorite } from './api-actions';

type OffersState = {
  city: CityName;
  offers: Offer[];
  isOffersLoading: boolean;
  hasOffersError: boolean;
};

const initialState: OffersState = {
  city: 'Paris',
  offers: [],
  isOffersLoading: true,
  hasOffersError: false,
};

export const offersReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(setOffers, (state, action) => {
      state.offers = action.payload;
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
