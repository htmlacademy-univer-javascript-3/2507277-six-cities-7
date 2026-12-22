import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus, CityName } from '../const';
import { Offer } from '../types/offer';
import { User } from '../types/user';
import { changeCity, requireAuthorization, setOffers } from './action';
import { checkAuth, fetchOffers, login } from './api-actions';

type AppState = {
  city: CityName;
  offers: Offer[];
  isOffersLoading: boolean;
  hasOffersError: boolean;
  authorizationStatus: AuthorizationStatus;
  user: User | null;
};

const initialState: AppState = {
  city: 'Paris',
  offers: [],
  isOffersLoading: true,
  hasOffersError: false,
  authorizationStatus: AuthorizationStatus.Unknown,
  user: null,
};

export const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(setOffers, (state, action) => {
      state.offers = action.payload;
    })
    .addCase(requireAuthorization, (state, action) => {
      state.authorizationStatus = action.payload;
      if (action.payload !== AuthorizationStatus.Auth) {
        state.user = null;
      }
    })
    .addCase(checkAuth.fulfilled, (state, action) => {
      state.user = action.payload;
    })
    .addCase(login.fulfilled, (state, action) => {
      state.user = action.payload;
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
