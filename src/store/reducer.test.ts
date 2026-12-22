import { describe, expect, it } from 'vitest';
import { AuthorizationStatus } from '../const';
import { makeOffer, makeOfferDetails, makeReview, user } from '../test-utils/fixtures';
import { changeCity, requireAuthorization } from './action';
import { checkAuth, fetchFavorites, fetchOffer, fetchOffers, login, postReview, toggleFavorite } from './api-actions';
import { offersReducer } from './offers-reducer';
import { userReducer } from './user-reducer';
import { offerReducer } from './offer-reducer';
import { favoritesReducer } from './favorites-reducer';

const offer = makeOffer();
const review = makeReview();
const offerData = { offer: makeOfferDetails(), nearbyOffers: [makeOffer({ id: 'nearby' })], reviews: [review] };
const init = { type: 'UNKNOWN' };

describe('offers reducer', () => {
  it('initializes with Paris and updates city and offers', () => {
    const state = offersReducer(undefined, init);
    expect(state.city).toBe('Paris');
    expect(offersReducer(state, changeCity('Amsterdam')).city).toBe('Amsterdam');
    expect(offersReducer(state, fetchOffers.fulfilled([offer], 'request', undefined)).offers).toEqual([offer]);
  });

  it('handles loading, success and failure', () => {
    const pending = offersReducer(undefined, fetchOffers.pending('request', undefined));
    expect(pending.isOffersLoading).toBe(true);
    const loaded = offersReducer(pending, fetchOffers.fulfilled([offer], 'request', undefined));
    expect(loaded).toMatchObject({ offers: [offer], isOffersLoading: false, hasOffersError: false });
    expect(offersReducer(pending, fetchOffers.rejected(new Error(), 'request', undefined))).toMatchObject({
      isOffersLoading: false, hasOffersError: true,
    });
  });

  it('updates favorite status in main offers', () => {
    const state = offersReducer(undefined, fetchOffers.fulfilled([offer], 'request', undefined));
    const updated = { ...offer, isFavorite: true };
    expect(offersReducer(state, toggleFavorite.fulfilled(updated, 'request', { id: offer.id, isFavorite: true })).offers).toEqual([updated]);
  });
});

describe('user reducer', () => {
  it('initializes, sets and resets authorization state', () => {
    const state = userReducer(undefined, init);
    expect(state.authorizationStatus).toBe(AuthorizationStatus.Unknown);
    const auth = userReducer(state, requireAuthorization(AuthorizationStatus.Auth));
    expect(auth.authorizationStatus).toBe(AuthorizationStatus.Auth);
    const checked = userReducer(auth, checkAuth.fulfilled(user, 'request', undefined));
    expect(checked.user).toEqual(user);
    const loggedIn = userReducer(auth, login.fulfilled(user, 'request', { email: user.email, password: 'pass1' }));
    expect(loggedIn.user).toEqual(user);
    expect(userReducer(checked, requireAuthorization(AuthorizationStatus.NoAuth))).toEqual({
      authorizationStatus: AuthorizationStatus.NoAuth, user: null,
    });
  });
});

describe('offer reducer', () => {
  it('handles loading a selected offer and ignores stale responses', () => {
    const pending = offerReducer(undefined, fetchOffer.pending('second', offer.id));
    expect(offerReducer(pending, fetchOffer.fulfilled(offerData, 'first', offer.id))).toBe(pending);
    const loaded = offerReducer(pending, fetchOffer.fulfilled(offerData, 'second', offer.id));
    expect(loaded.offerData).toEqual(offerData);
    expect(loaded.offerRequestId).toBeNull();
    const failure = offerReducer(pending, fetchOffer.rejected(null, 'second', offer.id, 'not-found'));
    expect(failure.offerError).toBe('not-found');
  });

  it('adds a posted review only to the current offer and updates bookmarks', () => {
    const pending = offerReducer(undefined, fetchOffer.pending('request', offer.id));
    const loaded = offerReducer(pending, fetchOffer.fulfilled(offerData, 'request', offer.id));
    const newReview = makeReview({ id: 'new-review' });
    const posted = offerReducer(loaded, postReview.fulfilled(newReview, 'post', { id: offer.id, review: newReview }));
    expect(posted.offerData?.reviews).toEqual([newReview, review]);
    const updated = offerReducer(posted, toggleFavorite.fulfilled({ ...offer, isFavorite: true }, 'toggle', { id: offer.id, isFavorite: true }));
    expect(updated.offerData?.offer.isFavorite).toBe(true);
  });
});

describe('favorites reducer', () => {
  it('loads favorites and reports errors', () => {
    const pending = favoritesReducer(undefined, fetchFavorites.pending('request', undefined));
    expect(pending.isLoading).toBe(true);
    const loaded = favoritesReducer(pending, fetchFavorites.fulfilled([offer], 'request', undefined));
    expect(loaded.offers).toEqual([offer]);
    expect(favoritesReducer(pending, fetchFavorites.rejected(new Error(), 'request', undefined)).hasError).toBe(true);
  });

  it('adds, removes and clears favorites on logout', () => {
    const add = { id: offer.id, isFavorite: true };
    const pending = favoritesReducer(undefined, toggleFavorite.pending('add', add));
    expect(pending.pendingIds).toEqual([offer.id]);
    const added = favoritesReducer(pending, toggleFavorite.fulfilled({ ...offer, isFavorite: true }, 'add', add));
    expect(added.offers).toHaveLength(1);
    expect(added.pendingIds).toEqual([]);
    const remove = { id: offer.id, isFavorite: false };
    const removing = favoritesReducer(added, toggleFavorite.pending('remove', remove));
    expect(favoritesReducer(removing, toggleFavorite.fulfilled(offer, 'remove', remove)).offers).toEqual([]);
    expect(favoritesReducer(added, requireAuthorization(AuthorizationStatus.NoAuth)).offers).toEqual([]);
  });
});
