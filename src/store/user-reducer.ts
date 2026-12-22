import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../const';
import { User } from '../types/user';
import { requireAuthorization } from './action';
import { checkAuth, login } from './api-actions';

type UserState = {
  authorizationStatus: AuthorizationStatus;
  user: User | null;
};

const INITIAL_STATE: UserState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  user: null,
};

export const userReducer = createReducer(INITIAL_STATE, (builder) => {
  builder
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
    });
});
