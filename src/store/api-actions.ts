import { createAsyncThunk } from '@reduxjs/toolkit';
import { AxiosInstance, isAxiosError } from 'axios';
import { AuthorizationStatus } from '../const';
import { dropToken, saveToken } from '../services/token';
import { Offer } from '../types/offer';
import { AuthData, AuthInfo, User } from '../types/user';
import { requireAuthorization } from './action';

export const fetchOffers = createAsyncThunk<Offer[], void, { extra: AxiosInstance }>(
  'offers/fetch',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<Offer[]>('/offers');
    return data;
  },
);

export const checkAuth = createAsyncThunk<User, void, { extra: AxiosInstance }>(
  'user/checkAuth',
  async (_arg, { dispatch, extra: api }) => {
    try {
      const { data } = await api.get<AuthInfo>('/login');
      const { token, ...user } = data;
      if (token) {
        saveToken(token);
      }
      dispatch(requireAuthorization(AuthorizationStatus.Auth));
      return user;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) {
        dropToken();
      }
      dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
      throw error;
    }
  },
);

export const login = createAsyncThunk<User, AuthData, { extra: AxiosInstance }>(
  'user/login',
  async (authData, { dispatch, extra: api }) => {
    const { data } = await api.post<AuthInfo>('/login', authData);
    const { token, ...user } = data;
    saveToken(token);
    dispatch(requireAuthorization(AuthorizationStatus.Auth));
    void dispatch(fetchOffers());
    return user;
  },
);

export const logout = createAsyncThunk<void, void, { extra: AxiosInstance }>(
  'user/logout',
  async (_arg, { dispatch, extra: api }) => {
    await api.delete('/logout');
    dropToken();
    dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
    void dispatch(fetchOffers());
  },
);
