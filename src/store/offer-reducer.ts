import { createReducer } from '@reduxjs/toolkit';
import { OfferError } from '../types/offer';
import { fetchOffer, OfferData, postReview, toggleFavorite } from './api-actions';

type OfferState = {
  offerData: OfferData | null;
  offerId: string | null;
  offerRequestId: string | null;
  offerError: OfferError | null;
};

const INITIAL_STATE: OfferState = {
  offerData: null,
  offerId: null,
  offerRequestId: null,
  offerError: null,
};

export const offerReducer = createReducer(INITIAL_STATE, (builder) => {
  builder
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
          state.offerError = action.payload ?? OfferError.Network;
        }
      }
    })
    .addCase(postReview.fulfilled, (state, action) => {
      if (state.offerData?.offer.id === action.meta.arg.id) {
        state.offerData.reviews.unshift(action.payload);
      }
    })
    .addCase(toggleFavorite.fulfilled, (state, action) => {
      if (state.offerData) {
        const { id, isFavorite } = action.payload;
        if (state.offerData.offer.id === id) {
          state.offerData.offer.isFavorite = isFavorite;
        }
        const nearbyOffer = state.offerData.nearbyOffers.find((offer) => offer.id === id);
        if (nearbyOffer) {
          nearbyOffer.isFavorite = isFavorite;
        }
      }
    });
});
