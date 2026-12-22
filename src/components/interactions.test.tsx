import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router-dom';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { describe, expect, it, vi } from 'vitest';
import { AuthorizationStatus, CITIES, SortType } from '../const';
import { requireAuthorization } from '../store/action';
import { checkAuth, fetchOffers } from '../store/api-actions';
import { makeOffer, makeReview, user } from '../test-utils/fixtures';
import { makeTestStore, renderWithStore } from '../test-utils/render';
import LoginPage from '../pages/login-page/login-page';
import CitiesList from './cities-list/cities-list';
import CommentForm from './comment-form/comment-form';
import Header from './header/header';
import Map from './map/map';
import OffersList from './offers-list/offers-list';
import PrivateRoute from './private-route/private-route';
import SortOptions from './sort-options/sort-options';
import MainPage from '../pages/main-page/main-page';

function Location(): JSX.Element {
  const { pathname } = useLocation();
  return <p>{pathname}</p>;
}

describe('component interactions', () => {
  it('selects a city when its link is clicked', () => {
    const handleCityChange = vi.fn();
    render(<CitiesList cities={CITIES} activeCity="Paris" onCityChange={handleCityChange} />);
    fireEvent.click(screen.getByRole('link', { name: 'Hamburg' }));
    expect(handleCityChange).toHaveBeenCalledWith('Hamburg');
  });

  it('opens the sort menu, selects an option and closes it', () => {
    const handleSortChange = vi.fn();
    render(<SortOptions sortType={SortType.Popular} onSortChange={handleSortChange} />);
    const trigger = screen.getByRole('button', { name: SortType.Popular });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByText(SortType.PriceAscending));
    expect(handleSortChange).toHaveBeenCalledWith(SortType.PriceAscending);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('reports the active offer during mouse entry and exit', () => {
    const onActiveOfferChange = vi.fn();
    renderWithStore(<OffersList offers={[makeOffer()]} onActiveOfferChange={onActiveOfferChange} />);
    const card = screen.getByRole('article');
    fireEvent.mouseEnter(card);
    fireEvent.mouseLeave(card);
    expect(onActiveOfferChange).toHaveBeenNthCalledWith(1, 'offer-1');
    expect(onActiveOfferChange).toHaveBeenNthCalledWith(2, null);
  });

  it('updates the city filter and sorts offers on the main page', () => {
    const store = makeTestStore();
    store.dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
    const first = makeOffer({ price: 200, title: 'Expensive place' });
    const second = makeOffer({ id: 'two', price: 80, title: 'Budget place' });
    const other = makeOffer({ id: 'three', city: { ...first.city, name: 'Cologne' }, title: 'Cologne place' });
    store.dispatch(fetchOffers.fulfilled([first, second, other], 'load', undefined));
    renderWithStore(<MainPage />, store);
    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: SortType.Popular }));
    fireEvent.click(screen.getByText(SortType.PriceAscending));
    expect(screen.getAllByRole('article')[0]).toHaveTextContent('Budget place');
    fireEvent.click(screen.getByRole('link', { name: 'Cologne' }));
    expect(screen.getByText('1 places to stay in Cologne')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(1);
    fireEvent.click(screen.getByRole('link', { name: 'Brussels' }));
    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
  });

  it('updates the icon of the active marker without replacing the map', () => {
    const offer = makeOffer();
    const offers = [offer];
    const { rerender, container } = render(<Map city={offer.city} offers={offers} />);
    const marker = container.querySelector('.leaflet-marker-icon');
    expect(marker).toHaveAttribute('src', '/img/pin.svg');
    const map = container.querySelector('.leaflet-container');
    rerender(<Map city={offer.city} offers={offers} activeOfferId={offer.id} />);
    expect(container.querySelector('.leaflet-marker-icon')).toHaveAttribute('src', '/img/pin-active.svg');
    expect(container.querySelector('.leaflet-marker-icon')).toBe(marker);
    expect(container.querySelector('.leaflet-container')).toBe(map);
    rerender(<Map city={offer.city} offers={offers} />);
    expect(container.querySelector('.leaflet-marker-icon')).toHaveAttribute('src', '/img/pin.svg');
  });

  it('redirects an unauthorized user when a bookmark is clicked', () => {
    const store = makeTestStore();
    store.dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
    renderWithStore(<><OffersList offers={[makeOffer()]} /><Location /></>, store);
    fireEvent.click(screen.getByRole('button', { name: 'To bookmarks' }));
    expect(screen.getByText('/login')).toBeInTheDocument();
  });

  it('submits a valid review and clears the fields', async () => {
    const api = axios.create();
    const mock = new MockAdapter(api);
    const store = makeTestStore(api);
    const comment = 'A lovely apartment near the city center with excellent facilities.';
    mock.onPost('/comments/offer-1', { rating: 5, comment }).reply(201, makeReview({ comment }));
    renderWithStore(<CommentForm offerId="offer-1" />, store);
    const textbox = screen.getByRole('textbox', { name: 'Your review' });
    const submit = screen.getByRole('button', { name: 'Submit' });
    fireEvent.click(screen.getAllByRole('radio')[0]);
    fireEvent.change(textbox, { target: { value: 'Too short' } });
    expect(submit).toBeDisabled();
    fireEvent.change(textbox, { target: { value: comment } });
    expect(submit).toBeEnabled();
    fireEvent.click(submit);
    await waitFor(() => expect(textbox).toHaveValue(''));
    expect(submit).toBeDisabled();
    expect(mock.history.post).toHaveLength(1);
  });

  it('keeps entered review text when the server rejects the request', async () => {
    const api = axios.create();
    const mock = new MockAdapter(api);
    mock.onPost('/comments/offer-1').reply(500);
    const comment = 'A lovely apartment near the city center with excellent facilities.';
    renderWithStore(<CommentForm offerId="offer-1" />, makeTestStore(api));
    const textbox = screen.getByRole('textbox', { name: 'Your review' });
    fireEvent.click(screen.getAllByRole('radio')[0]);
    fireEvent.change(textbox, { target: { value: comment } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not submit the review');
    expect(textbox).toHaveValue(comment);
    expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
  });

  it('logs in with entered credentials and redirects to main', async () => {
    const api = axios.create();
    const mock = new MockAdapter(api);
    mock.onPost('/login', { email: user.email, password: 'pass1' }).reply(200, { ...user, token: 'test-token' });
    mock.onGet('/offers').reply(200, []);
    mock.onGet('/favorite').reply(200, []);
    const store = makeTestStore(api);
    store.dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
    renderWithStore(<Routes><Route path="/login" element={<LoginPage />} /><Route path="/" element={<h1>Main</h1>} /></Routes>, store, '/login');
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: user.email } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'pass1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('heading', { name: 'Main' })).toBeInTheDocument();
    expect(store.getState().user.authorizationStatus).toBe(AuthorizationStatus.Auth);
    localStorage.clear();
  });

  it('navigates from login to a random city and applies the city filter', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.65);
    const store = makeTestStore();
    store.dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
    try {
      renderWithStore(
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<h1>Main</h1>} />
        </Routes>, store, '/login',
      );
      const link = screen.getByRole('link', { name: CITIES[3] });
      fireEvent.click(link);
      expect(screen.getByRole('heading', { name: 'Main' })).toBeInTheDocument();
      expect(store.getState().offers.city).toBe(CITIES[3]);
    } finally {
      random.mockRestore();
    }
  });

  it('checks that a password contains a letter and digit', () => {
    const store = makeTestStore();
    store.dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
    renderWithStore(<LoginPage />, store);
    const password = screen.getByLabelText('Password');
    fireEvent.change(password, { target: { value: 'letters' } });
    expect(password).toBeInvalid();
    fireEvent.change(password, { target: { value: '12345' } });
    expect(password).toBeInvalid();
    fireEvent.change(password, { target: { value: 'letters1' } });
    expect(password).toBeValid();
  });

  it('updates the favorite button and header counter after adding and removing an offer', async () => {
    const api = axios.create();
    const mock = new MockAdapter(api);
    const offer = makeOffer();
    mock.onPost(`/favorite/${offer.id}/1`).reply(200, { ...offer, isFavorite: true });
    mock.onPost(`/favorite/${offer.id}/0`).reply(200, offer);
    mock.onGet('/favorite').replyOnce(200, [{ ...offer, isFavorite: true }]).onGet('/favorite').reply(200, []);
    const store = makeTestStore(api);
    store.dispatch(requireAuthorization(AuthorizationStatus.Auth));
    store.dispatch(checkAuth.fulfilled(user, 'check', undefined));
    store.dispatch(fetchOffers.fulfilled([offer], 'load', undefined));
    renderWithStore(<MainPage />, store);
    fireEvent.click(screen.getByRole('button', { name: 'To bookmarks' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'In bookmarks' })).toBeEnabled();
      expect(screen.getByText('1', { selector: '.header__favorite-count' })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'In bookmarks' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'To bookmarks' })).toBeEnabled();
      expect(screen.getByText('0', { selector: '.header__favorite-count' })).toBeInTheDocument();
    });
  });

  it('logs out from the header and shows guest navigation', async () => {
    const api = axios.create();
    const mock = new MockAdapter(api);
    mock.onDelete('/logout').reply(204);
    mock.onGet('/offers').reply(200, []);
    const store = makeTestStore(api);
    store.dispatch(requireAuthorization(AuthorizationStatus.Auth));
    store.dispatch(checkAuth.fulfilled(user, 'check', undefined));
    renderWithStore(<Header />, store);
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
  });
});

describe('PrivateRoute', () => {
  const renderPrivate = (status: AuthorizationStatus) => {
    const store = makeTestStore();
    store.dispatch(requireAuthorization(status));
    renderWithStore(
      <Routes>
        <Route path="/favorites" element={<PrivateRoute><h1>Private content</h1></PrivateRoute>} />
        <Route path="/login" element={<h1>Login</h1>} />
      </Routes>, store, '/favorites',
    );
  };

  it('shows loading while authorization is unknown', () => {
    renderPrivate(AuthorizationStatus.Unknown);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('redirects guests to login', () => {
    renderPrivate(AuthorizationStatus.NoAuth);
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
  });

  it('renders private content for authorized users', () => {
    renderPrivate(AuthorizationStatus.Auth);
    expect(screen.getByRole('heading', { name: 'Private content' })).toBeInTheDocument();
  });
});
