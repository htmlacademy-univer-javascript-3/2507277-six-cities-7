import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { describe, expect, it } from 'vitest';
import { AuthorizationStatus } from '../const';
import { requireAuthorization } from '../store/action';
import { makeOffer, makeOfferDetails, makeReview } from '../test-utils/fixtures';
import { makeTestStore, renderWithStore } from '../test-utils/render';
import FavoritesPage from './favorites-page/favorites-page';
import OfferPage from './offer-page/offer-page';

describe('favorite page', () => {
  it('loads favorite offers and removes a bookmark', async () => {
    const api = axios.create();
    const mock = new MockAdapter(api);
    const offer = makeOffer({ isFavorite: true });
    mock.onGet('/favorite').replyOnce(200, [offer]).onGet('/favorite').reply(200, []);
    mock.onPost(`/favorite/${offer.id}/0`).reply(200, { ...offer, isFavorite: false });
    const store = makeTestStore(api);
    store.dispatch(requireAuthorization(AuthorizationStatus.Auth));
    renderWithStore(<FavoritesPage />, store);
    expect(await screen.findByRole('heading', { name: 'Saved listing' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: offer.title })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'In bookmarks' }));
    await waitFor(() => {
      expect(mock.history.get).toHaveLength(2);
      expect(store.getState().favorites.isLoading).toBe(false);
      expect(screen.getByText('Nothing yet saved.')).toBeInTheDocument();
    });
    expect(store.getState().favorites.offers).toHaveLength(0);
  });
});

describe('offer page', () => {
  const setup = (authorizationStatus: AuthorizationStatus, offerExists = true) => {
    const api = axios.create();
    const mock = new MockAdapter(api);
    const offer = makeOfferDetails({ bedrooms: 1, maxAdults: 1, images: Array.from({ length: 7 }, (_, index) => `/img/photo-${index}.jpg`) });
    mock.onGet(`/offers/${offer.id}`).reply(offerExists ? 200 : 404, offer);
    mock.onGet(`/offers/${offer.id}/nearby`).reply(200, [makeOffer({ id: 'nearby', title: 'Nearby place' })]);
    mock.onGet(`/comments/${offer.id}`).reply(200, [makeReview()]);
    const store = makeTestStore(api);
    store.dispatch(requireAuthorization(authorizationStatus));
    renderWithStore(
      <Routes>
        <Route path="/offer/:id" element={<OfferPage isAuthorized={authorizationStatus === AuthorizationStatus.Auth} />} />
        <Route path="/404" element={<h1>404 Not Found</h1>} />
      </Routes>, store, `/offer/${offer.id}`,
    );
    return { offer, store };
  };

  it('loads and displays offer details, reviews and nearby offers for guests', async () => {
    const { offer } = setup(AuthorizationStatus.NoAuth);
    expect(await screen.findByRole('heading', { name: offer.title })).toBeInTheDocument();
    expect(screen.getByText('Great stay.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nearby place' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Submit' })).not.toBeInTheDocument();
    expect(screen.getByText('1 Bedroom')).toBeInTheDocument();
    expect(screen.getByText('Max 1 adult')).toBeInTheDocument();
    const galleryImages = screen.getAllByRole('img', { name: offer.title }).filter((image) => image.classList.contains('offer__image'));
    expect(galleryImages).toHaveLength(6);
  });

  it('shows the review form for authorized users', async () => {
    setup(AuthorizationStatus.Auth);
    expect(await screen.findByRole('textbox', { name: 'Your review' })).toBeInTheDocument();
  });

  it('redirects to the 404 page when an offer does not exist', async () => {
    const { store } = setup(AuthorizationStatus.NoAuth, false);
    await waitFor(() => expect(store.getState().offer.offerError).toBe('not-found'));
    expect(await screen.findByRole('heading', { name: '404 Not Found' })).toBeInTheDocument();
  });
});
