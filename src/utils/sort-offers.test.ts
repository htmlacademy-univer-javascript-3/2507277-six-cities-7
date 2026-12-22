import { describe, expect, it } from 'vitest';
import { SortType } from '../const';
import { makeOffer } from '../test-utils/fixtures';
import { sortOffers } from './sort-offers';

describe('offer sorting', () => {
  const offers = [
    makeOffer({ id: 'one', price: 120, rating: 3 }),
    makeOffer({ id: 'two', price: 100, rating: 4 }),
    makeOffer({ id: 'three', price: 150, rating: 5 }),
  ];

  it.each([
    [SortType.Popular, ['one', 'two', 'three']],
    [SortType.PriceAscending, ['two', 'one', 'three']],
    [SortType.PriceDescending, ['three', 'one', 'two']],
    [SortType.Rating, ['three', 'two', 'one']],
  ])('sorts by %s without mutating input', (sortType, expected) => {
    expect(sortOffers(offers, sortType).map((offer) => offer.id)).toEqual(expected);
    expect(offers.map((offer) => offer.id)).toEqual(['one', 'two', 'three']);
  });
});
