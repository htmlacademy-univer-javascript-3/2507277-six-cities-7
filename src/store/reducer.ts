import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus, CityName } from '../const';
import { Offer } from '../types/offer';
import { User } from '../types/user';
import { changeCity, requireAuthorization, setOffers } from './action';
import { checkAuth, fetchOffer, fetchOffers, login, OfferData, postReview } from './api-actions';

type AppState = {
  city: CityName;
  offers: Offer[];
  isOffersLoading: boolean;
  hasOffersError: boolean;
  authorizationStatus: AuthorizationStatus;
  user: User | null;
  offerData: OfferData | null;
  offerId: string | null;
  offerRequestId: string | null;
  offerError: 'not-found' | 'network' | null;
};

const initialState: AppState = {
  city: 'Paris',
  offers: [],
  isOffersLoading: true,
  hasOffersError: false,
  authorizationStatus: AuthorizationStatus.Unknown,
  user: null,
  offerData: null,
  offerId: null,
  offerRequestId: null,
  offerError: null,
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
    })
    .addCase(fetchOffer.pending, (state, action) => {
      state.offerData = null;
      state.offerId = action.meta.arg;
      state.offerRequestId = action.meta.requestId;
      state.offerError = null;
    })
    .addCase(fetchOffer.fulfilled, (state, action) => {
      if (state.offerRequestId === action.meta.requestId) {
        state.offerData = action.payload;
        state.offerRequestId = null;
      }
    })
    .addCase(fetchOffer.rejected, (state, action) => {
      if (state.offerRequestId === action.meta.requestId) {
        state.offerRequestId = null;
        if (!action.meta.aborted) {
          state.offerError = action.payload ?? 'network';
        }
      }
    })
    .addCase(postReview.fulfilled, (state, action) => {
      if (state.offerData?.offer.id === action.meta.arg.id) {
        state.offerData.reviews.unshift(action.payload);
      }
    });
});
