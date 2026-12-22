import { combineReducers } from '@reduxjs/toolkit';
import { offersReducer } from './offers-reducer';
import { userReducer } from './user-reducer';
import { offerReducer } from './offer-reducer';

export const reducer = combineReducers({
  offers: offersReducer,
  user: userReducer,
  offer: offerReducer,
});
