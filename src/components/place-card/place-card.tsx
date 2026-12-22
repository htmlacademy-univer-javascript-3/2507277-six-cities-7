import { generatePath, Link } from 'react-router-dom';
import { AppRoute, FULL_PERCENT, MAX_RATING } from '../../const';
import { CardVariant, Offer } from '../../types/offer';
import FavoriteButton from '../favorite-button/favorite-button';

type PlaceCardProps = {
  offer: Offer;
  variant?: CardVariant;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
};

const ImageSize = {
  Favorite: { width: 150, height: 110 },
  Default: { width: 260, height: 200 },
} as const;

function PlaceCard({ offer, variant = 'cities', onMouseEnter, onMouseLeave }: PlaceCardProps): JSX.Element {
  const isFavorite = variant === 'favorites';
  const imageSize = isFavorite ? ImageSize.Favorite : ImageSize.Default;
  const offerUrl = generatePath(AppRoute.Offer, { id: offer.id });

  return (
    <article className={`${variant}__card place-card`} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      {offer.isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>
      )}
      <div className={`${variant}__image-wrapper place-card__image-wrapper`}>
        <Link to={offerUrl}>
          <img
            className="place-card__image"
            src={offer.previewImage}
            {...imageSize}
            style={{ height: imageSize.height, objectFit: 'cover' }}
            alt={offer.title}
          />
        </Link>
      </div>
      <div className={`place-card__info${isFavorite ? ' favorites__card-info' : ''}`}>
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value">&euro;{offer.price}</b>
            <span className="place-card__price-text">&#47;&nbsp;night</span>
          </div>
          <FavoriteButton id={offer.id} isFavorite={offer.isFavorite} />
        </div>
        <div className="place-card__rating rating">
          <div className="place-card__stars rating__stars">
            <span style={{ width: `${Math.round(offer.rating) * FULL_PERCENT / MAX_RATING}%` }}></span>
            <span className="visually-hidden">Rating</span>
          </div>
        </div>
        <h2 className="place-card__name">
          <Link to={offerUrl}>{offer.title}</Link>
        </h2>
        <p className="place-card__type">{offer.type.charAt(0).toUpperCase() + offer.type.slice(1)}</p>
      </div>
    </article>
  );
}

export default PlaceCard;
