import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { beforeEach, describe, expect, it } from 'vitest';
import { makeOffer, makeOfferDetails, makeReview, user } from '../test-utils/fixtures';
import { makeTestStore } from '../test-utils/render';
import { AuthorizationStatus } from '../const';
import { dropToken, getToken, saveToken } from '../services/token';
import { checkAuth, fetchFavorites, fetchOffer, fetchOffers, login, logout, postReview, toggleFavorite } from './api-actions';

describe('API actions', () => {
  const api = axios.create();
  const mock = new MockAdapter(api);
  let store: ReturnType<typeof makeTestStore>;

  beforeEach(() => {
    mock.reset();
    store = makeTestStore(api);
    dropToken();
  });

  it('loads offers and reports a network failure', async () => {
    const offers = [makeOffer()];
    mock.onGet('/offers').replyOnce(200, offers).onGet('/offers').networkErrorOnce();
    expect(fetchOffers.fulfilled.match(await store.dispatch(fetchOffers()))).toBe(true);
    expect(store.getState().offers.offers).toEqual(offers);
    expect(fetchOffers.rejected.match(await store.dispatch(fetchOffers()))).toBe(true);
    expect(store.getState().offers.hasOffersError).toBe(true);
  });

  it('loads the selected offer, nearby offers and reviews', async () => {
    const offer = makeOfferDetails();
    const nearbyOffers = [makeOffer({ id: 'nearby' })];
    const reviews = [makeReview()];
    mock.onGet(`/offers/${offer.id}`).reply(200, offer);
    mock.onGet(`/offers/${offer.id}/nearby`).reply(200, nearbyOffers);
    mock.onGet(`/comments/${offer.id}`).reply(200, reviews);
    await expect(store.dispatch(fetchOffer(offer.id)).unwrap()).resolves.toEqual({ offer, nearbyOffers, reviews });
    expect(mock.history.get).toHaveLength(3);
  });

  it('rejects with not-found when the selected offer does not exist', async () => {
    mock.onGet('/offers/missing').reply(404);
    await expect(store.dispatch(fetchOffer('missing')).unwrap()).rejects.toBe('not-found');
  });

  it('submits review data to the offer endpoint', async () => {
    const review = makeReview();
    const formData = { rating: review.rating, comment: review.comment };
    mock.onPost('/comments/offer-1', formData).reply(201, review);
    await expect(store.dispatch(postReview({ id: 'offer-1', review: formData })).unwrap()).resolves.toEqual(review);
  });

  it('loads and toggles favorites using the API', async () => {
    const offer = makeOffer({ isFavorite: true });
    mock.onGet('/favorite').reply(200, [offer]);
    await store.dispatch(fetchFavorites());
    expect(store.getState().favorites.offers).toEqual([offer]);
    mock.onPost(`/favorite/${offer.id}/0`).reply(200, { ...offer, isFavorite: false });
    await store.dispatch(toggleFavorite({ id: offer.id, isFavorite: false }));
    expect(store.getState().favorites.offers).toEqual([]);
  });

  it('clears an invalid stored token when the authorization check returns 401', async () => {
    saveToken('invalid-token');
    mock.onGet('/login').reply(401);
    expect(checkAuth.rejected.match(await store.dispatch(checkAuth()))).toBe(true);
    expect(getToken()).toBe('');
    expect(store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
  });

  it('stores the login token and removes it on sign-out', async () => {
    const credentials = { email: user.email, password: 'pass1' };
    mock.onPost('/login', credentials).reply(200, { ...user, token: 'test-token' });
    mock.onGet('/favorite').reply(200, []);
    mock.onGet('/offers').reply(200, []);
    mock.onDelete('/logout').reply(204);
    await store.dispatch(login(credentials)).unwrap();
    expect(getToken()).toBe('test-token');
    expect(store.getState().user.user).toEqual(user);
    await store.dispatch(logout()).unwrap();
    expect(getToken()).toBe('');
    expect(store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
  });
});
