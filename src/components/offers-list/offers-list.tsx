import { memo } from 'react';
import { CardVariant, Offer } from '../../types/offer';
import PlaceCard from '../place-card/place-card';

type OffersListProps = {
  offers: Offer[];
  variant?: CardVariant;
  onActiveOfferChange?: (offerId: Offer['id'] | null) => void;
};

const OffersList = memo(({ offers, variant = 'cities', onActiveOfferChange }: OffersListProps): JSX.Element => {
  const listClassName = variant === 'favorites' ? 'favorites__places' : `${variant}__list places__list`;

  return (
    <div
      className={variant === 'cities' ? 'cities__places-list places__list tabs__content' : listClassName}
    >
      {offers.map((offer) => (
        <PlaceCard
          key={offer.id}
          offer={offer}
          variant={variant}
          onMouseEnter={() => onActiveOfferChange?.(offer.id)}
          onMouseLeave={() => onActiveOfferChange?.(null)}
        />
      ))}
    </div>
  );
});

OffersList.displayName = 'OffersList';
export default OffersList;
