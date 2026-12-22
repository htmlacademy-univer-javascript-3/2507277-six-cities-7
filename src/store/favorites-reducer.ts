import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../const';
import { Offer } from '../types/offer';
import { requireAuthorization } from './action';
import { fetchFavorites, toggleFavorite } from './api-actions';

type FavoritesState = {
  offers: Offer[];
  isLoading: boolean;
  hasError: boolean;
  requestId: string | null;
  pendingIds: string[];
};

const INITIAL_STATE: FavoritesState = {
  offers: [],
  isLoading: false,
  hasError: false,
  requestId: null,
  pendingIds: [],
};

export const favoritesReducer = createReducer(INITIAL_STATE, (builder) => {
  builder
    .addCase(requireAuthorization, (_state, action) => {
      if (action.payload !== AuthorizationStatus.Auth) {
        return INITIAL_STATE;
      }
    })
    .addCase(fetchFavorites.pending, (state, action) => {
      state.isLoading = true;
      state.hasError = false;
      state.requestId = action.meta.requestId;
    })
    .addCase(fetchFavorites.fulfilled, (state, action) => {
      if (state.requestId === action.meta.requestId) {
        state.offers = action.payload;
        state.isLoading = false;
        state.requestId = null;
      }
    })
    .addCase(fetchFavorites.rejected, (state, action) => {
      if (state.requestId === action.meta.requestId) {
        state.isLoading = false;
        state.hasError = true;
        state.requestId = null;
      }
    })
    .addCase(toggleFavorite.pending, (state, action) => {
      state.pendingIds.push(action.meta.arg.id);
    })
    .addCase(toggleFavorite.fulfilled, (state, action) => {
      const { id, isFavorite } = action.payload;
      if (state.pendingIds.includes(id)) {
        state.pendingIds = state.pendingIds.filter((pendingId) => pendingId !== id);
        state.offers = state.offers.filter((offer) => offer.id !== id);
        if (isFavorite) {
          state.offers.push(action.payload);
        }
      }
    })
    .addCase(toggleFavorite.rejected, (state, action) => {
      state.pendingIds = state.pendingIds.filter((id) => id !== action.meta.arg.id);
    });
});
