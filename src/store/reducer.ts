import { createReducer } from '@reduxjs/toolkit';
import { CityName } from '../const';
import { Offer } from '../types/offer';
import { changeCity, setOffers } from './action';
import { fetchOffers } from './api-actions';

type AppState = {
  city: CityName;
  offers: Offer[];
  isOffersLoading: boolean;
  hasOffersError: boolean;
};

const initialState: AppState = {
  city: 'Paris',
  offers: [],
  isOffersLoading: false,
  hasOffersError: false,
};

export const reducer = createReducer(initialState, (builder) => {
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
    });
});
