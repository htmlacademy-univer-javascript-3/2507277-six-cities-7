import { createAsyncThunk } from '@reduxjs/toolkit';
import { AxiosInstance, isAxiosError } from 'axios';
import { StatusCodes } from 'http-status-codes';
import { ApiRoute, AuthorizationStatus } from '../const';
import { dropToken, saveToken } from '../services/token';
import { Offer, OfferDetails, OfferError } from '../types/offer';
import { Review, ReviewFormData } from '../types/review';
import { AuthData, AuthInfo, User } from '../types/user';
import { requireAuthorization } from './action';
import type { RootState } from './index';
import { selectFavoritesLoading, selectPendingFavoriteIds } from './selectors';

export const fetchOffers = createAsyncThunk<Offer[], void, { extra: AxiosInstance }>(
  'offers/fetch',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<Offer[]>(ApiRoute.Offers);
    return data;
  },
);

export const fetchFavorites = createAsyncThunk<Offer[], void, { extra: AxiosInstance; state: RootState }>(
  'favorites/fetch',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<Offer[]>(ApiRoute.Favorites);
    return data;
  },
  {
    condition: (_arg, { getState }) => {
      const state = getState();
      return !selectFavoritesLoading(state) && selectPendingFavoriteIds(state).length === 0;
    },
  },
);

export const checkAuth = createAsyncThunk<User, void, { extra: AxiosInstance; state: RootState }>(
  'user/checkAuth',
  async (_arg, { dispatch, extra: api }) => {
    try {
      const { data } = await api.get<AuthInfo>(ApiRoute.Login);
      const { token, ...user } = data;
      if (token) {
        saveToken(token);
      }
      dispatch(requireAuthorization(AuthorizationStatus.Auth));
      void dispatch(fetchFavorites());
      return user;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === StatusCodes.UNAUTHORIZED) {
        dropToken();
      }
      dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
      throw error;
    }
  },
);

export const login = createAsyncThunk<User, AuthData, { extra: AxiosInstance; state: RootState }>(
  'user/login',
  async (authData, { dispatch, extra: api }) => {
    const { data } = await api.post<AuthInfo>(ApiRoute.Login, authData);
    const { token, ...user } = data;
    saveToken(token);
    dispatch(requireAuthorization(AuthorizationStatus.Auth));
    void dispatch(fetchOffers());
    void dispatch(fetchFavorites());
    return user;
  },
);

export const logout = createAsyncThunk<void, void, { extra: AxiosInstance }>(
  'user/logout',
  async (_arg, { dispatch, extra: api }) => {
    await api.delete(ApiRoute.Logout);
    dropToken();
    dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
    void dispatch(fetchOffers());
  },
);

export type OfferData = {
  offer: OfferDetails;
  reviews: Review[];
  nearbyOffers: Offer[];
};

export const fetchOffer = createAsyncThunk<OfferData, string, { extra: AxiosInstance; rejectValue: OfferError }>(
  'offer/fetch',
  async (id, { extra: api, signal, rejectWithValue }) => {
    try {
      const { data: offer } = await api.get<OfferDetails>(`${ApiRoute.Offers}/${id}`, { signal });
      const [{ data: nearbyOffers }, { data: reviews }] = await Promise.all([
        api.get<Offer[]>(`${ApiRoute.Offers}/${id}/nearby`, { signal }),
        api.get<Review[]>(`${ApiRoute.Comments}/${id}`, { signal }),
      ]);
      return { offer, nearbyOffers, reviews };
    } catch (error) {
      return rejectWithValue(isAxiosError(error) && error.response?.status === StatusCodes.NOT_FOUND ? OfferError.NotFound : OfferError.Network);
    }
  },
);

export const postReview = createAsyncThunk<Review, { id: string; review: ReviewFormData }, { extra: AxiosInstance }>(
  'offer/postReview',
  async ({ id, review }, { extra: api }) => {
    const { data } = await api.post<Review>(`${ApiRoute.Comments}/${id}`, review);
    return data;
  },
);

export const toggleFavorite = createAsyncThunk<Offer, { id: string; isFavorite: boolean }, { extra: AxiosInstance; state: RootState }>(
  'favorites/toggle',
  async ({ id, isFavorite }, { extra: api }) => {
    const { data } = await api.post<Offer>(`${ApiRoute.Favorites}/${id}/${Number(isFavorite)}`);
    return data;
  },
  {
    condition: ({ id }, { getState }) => {
      const state = getState();
      return !selectFavoritesLoading(state) && !selectPendingFavoriteIds(state).includes(id);
    },
  },
);
