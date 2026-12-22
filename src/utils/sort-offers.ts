import { SortType } from '../const';
import { Offer } from '../types/offer';

export function sortOffers(offers: Offer[], sortType: SortType): Offer[] {
  switch (sortType) {
    case SortType.PriceAscending:
      return [...offers].sort((first, second) => first.price - second.price);
    case SortType.PriceDescending:
      return [...offers].sort((first, second) => second.price - first.price);
    case SortType.Rating:
      return [...offers].sort((first, second) => second.rating - first.rating);
    default:
      return offers;
  }
}
