import { Offer, OfferDetails } from '../types/offer';
import { Review } from '../types/review';
import { User } from '../types/user';

const location = { latitude: 48.8566, longitude: 2.3522, zoom: 10 };

export const makeOffer = (overrides: Partial<Offer> = {}): Offer => ({
  id: 'offer-1',
  title: 'Lovely apartment',
  type: 'apartment',
  city: { name: 'Paris', location },
  location,
  price: 120,
  rating: 4.5,
  isPremium: true,
  isFavorite: false,
  previewImage: '/img/apartment-01.jpg',
  ...overrides,
});

export const makeOfferDetails = (overrides: Partial<OfferDetails> = {}): OfferDetails => ({
  ...makeOffer(),
  description: 'A comfortable place to stay.',
  images: ['/img/apartment-01.jpg'],
  bedrooms: 2,
  maxAdults: 3,
  goods: ['Wifi'],
  host: { name: 'Alice', avatarUrl: '/img/avatar-angelina.jpg', isPro: true },
  ...overrides,
});

export const makeReview = (overrides: Partial<Review> = {}): Review => ({
  id: 'review-1',
  date: '2025-01-15T12:00:00.000Z',
  user: { name: 'Alice', avatarUrl: '/img/avatar-angelina.jpg', isPro: false },
  comment: 'Great stay.',
  rating: 5,
  ...overrides,
});

export const user: User = { name: 'Alice', email: 'alice@example.com', avatarUrl: '/img/avatar-angelina.jpg', isPro: true };
