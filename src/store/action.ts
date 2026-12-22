import { createAction } from '@reduxjs/toolkit';
import { AuthorizationStatus, CityName } from '../const';

export const changeCity = createAction<CityName>('city/change');
export const requireAuthorization = createAction<AuthorizationStatus>('user/requireAuthorization');
