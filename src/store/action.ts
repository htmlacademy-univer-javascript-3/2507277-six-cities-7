import { createAction } from '@reduxjs/toolkit';
import { AuthorizationStatus, CityName } from '../const';
import { Offer } from '../types/offer';

export const changeCity = createAction<CityName>('city/change');
export const setOffers = createAction<Offer[]>('offers/set');
export const requireAuthorization = createAction<AuthorizationStatus>('user/requireAuthorization');
