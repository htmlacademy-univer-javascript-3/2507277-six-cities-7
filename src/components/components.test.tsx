import { screen, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthorizationStatus, CITIES, SortType } from '../const';
import LoginPage from '../pages/login-page/login-page';
import NotFoundPage from '../pages/not-found-page/not-found-page';
import { requireAuthorization } from '../store/action';
import { checkAuth, fetchFavorites } from '../store/api-actions';
import { makeOffer, makeReview, user } from '../test-utils/fixtures';
import { makeTestStore, renderWithStore } from '../test-utils/render';
import CitiesList from './cities-list/cities-list';
import CommentForm from './comment-form/comment-form';
import FavoriteButton from './favorite-button/favorite-button';
import Header from './header/header';
import NoPlaces from './no-places/no-places';
import OffersList from './offers-list/offers-list';
import PlaceCard from './place-card/place-card';
import Review from './review/review';
import ReviewsList from './reviews-list/reviews-list';
import SortOptions from './sort-options/sort-options';
import Spinner from './spinner/spinner';

describe('simple components', () => {
  it('renders all cities and marks the active city', () => {
    render(<CitiesList cities={CITIES} activeCity="Paris" onCityChange={vi.fn()} />);
    CITIES.forEach((city) => expect(screen.getByRole('link', { name: city })).toBeInTheDocument());
    expect(screen.getByRole('link', { name: 'Paris' })).toHaveAttribute('aria-current', 'true');
  });

  it('renders the selected sort option with a closed menu', () => {
    render(<SortOptions sortType={SortType.Rating} onSortChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: SortType.Rating })).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders an offer with price, title and bookmark', () => {
    const offer = makeOffer();
    renderWithStore(<PlaceCard offer={offer} />);
    const links = screen.getAllByRole('link', { name: offer.title });
    expect(links).toHaveLength(2);
    links.forEach((link) => expect(link).toHaveAttribute('href', `/offer/${offer.id}`));
    expect(screen.getByText('€120')).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(screen.getByText('Apartment', { selector: '.place-card__type' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'To bookmarks' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('renders each offer in the list', () => {
    renderWithStore(<OffersList offers={[makeOffer(), makeOffer({ id: 'two', title: 'Second apartment' })]} />);
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('renders a selected favorite button', () => {
    renderWithStore(<FavoriteButton id="one" isFavorite />);
    expect(screen.getByRole('button', { name: 'In bookmarks' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders the no-places message and current city', () => {
    render(<NoPlaces city="Cologne" />);
    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.getByText(/in Cologne/)).toBeInTheDocument();
  });

  it('renders the loading indicator', () => {
    render(<Spinner />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading...');
  });

  it('renders a review and its date', () => {
    const review = makeReview();
    render(<ul><Review review={review} /></ul>);
    expect(screen.getByText(review.comment)).toBeInTheDocument();
    expect(screen.getByText(review.user.name)).toBeInTheDocument();
    expect(screen.getByText('January 2025')).toBeInTheDocument();
  });

  it('renders at most ten newest reviews and the total count', () => {
    const reviews = Array.from({ length: 11 }, (_, index) => makeReview({
      id: String(index),
      date: new Date(2025, 0, index + 1).toISOString(),
      comment: `Review ${index}`,
    }));
    render(<ReviewsList reviews={reviews} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(10);
    expect(screen.getByRole('heading', { name: /Reviews.*11/ })).toBeInTheDocument();
    expect(screen.queryByText('Review 0')).not.toBeInTheDocument();
  });

  it('renders review fields with a disabled submit button', () => {
    renderWithStore(<CommentForm offerId="one" />);
    expect(screen.getByRole('textbox', { name: 'Your review' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('renders navigation for a guest', () => {
    const store = makeTestStore();
    store.dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
    renderWithStore(<Header />, store);
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  });

  it('renders the authorized user and their favorite count', () => {
    const store = makeTestStore();
    store.dispatch(requireAuthorization(AuthorizationStatus.Auth));
    store.dispatch(checkAuth.fulfilled(user, 'check', undefined));
    store.dispatch(fetchFavorites.pending('favorites', undefined));
    store.dispatch(fetchFavorites.fulfilled([makeOffer({ isFavorite: true })], 'favorites', undefined));
    renderWithStore(<Header />, store);
    expect(screen.getByText(user.email)).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  });

  it('renders login fields and sign-in button', () => {
    const store = makeTestStore();
    store.dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
    renderWithStore(<LoginPage />, store);
    expect(screen.getByPlaceholderText('Email')).toHaveAttribute('type', 'email');
    expect(screen.getByPlaceholderText('Password')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('renders the not found page and home link', () => {
    renderWithStore(<NotFoundPage />);
    expect(screen.getByRole('heading', { name: '404 Not Found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'На главную' })).toHaveAttribute('href', '/');
  });
});
