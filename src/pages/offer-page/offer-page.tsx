import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useParams } from 'react-router-dom';
import CommentForm from '../../components/comment-form/comment-form';
import Map from '../../components/map/map';
import OffersList from '../../components/offers-list/offers-list';
import ReviewsList from '../../components/reviews-list/reviews-list';
import NotFoundPage from '../not-found-page/not-found-page';
import Header from '../../components/header/header';
import Spinner from '../../components/spinner/spinner';
import FavoriteButton from '../../components/favorite-button/favorite-button';
import { AppDispatch } from '../../store';
import { fetchOffer, OfferData } from '../../store/api-actions';
import { selectAuthorizationStatus, selectOfferData, selectOfferError, selectOfferId } from '../../store/selectors';
import { AppRoute, AuthorizationStatus, FULL_PERCENT, MAX_RATING } from '../../const';
import { OfferError } from '../../types/offer';

type OfferPageProps = {
  isAuthorized: boolean;
};

type OfferContentProps = OfferData & OfferPageProps;

type LoadedOfferPageProps = OfferPageProps & { id: string };

const MAX_NEARBY_OFFERS = 3;
const MAX_IMAGES = 6;

function OfferContent({ offer, reviews: currentReviews, nearbyOffers, isAuthorized }: OfferContentProps): JSX.Element {
  const currentNearbyOffers = useMemo(() => nearbyOffers.slice(0, MAX_NEARBY_OFFERS), [nearbyOffers]);
  const mapOffers = useMemo(() => [...currentNearbyOffers, offer], [currentNearbyOffers, offer]);

  return (
    <div className="page">
      <Header />

      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {offer.images.slice(0, MAX_IMAGES).map((image) => (
                <div className="offer__image-wrapper" key={image}>
                  <img className="offer__image" src={image} alt={offer.title} />
                </div>
              ))}
            </div>
          </div>
          <div className="offer__container container">
            <div className="offer__wrapper">
              {offer.isPremium && (
                <div className="offer__mark">
                  <span>Premium</span>
                </div>
              )}
              <div className="offer__name-wrapper">
                <h1 className="offer__name">
                  {offer.title}
                </h1>
                <FavoriteButton id={offer.id} isFavorite={offer.isFavorite} variant="offer" />
              </div>
              <div className="offer__rating rating">
                <div className="offer__stars rating__stars">
                  <span style={{ width: `${Math.round(offer.rating) * FULL_PERCENT / MAX_RATING}%` }}></span>
                  <span className="visually-hidden">Rating</span>
                </div>
                <span className="offer__rating-value rating__value">{offer.rating}</span>
              </div>
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">{offer.type.charAt(0).toUpperCase() + offer.type.slice(1)}</li>
                <li className="offer__feature offer__feature--bedrooms">{offer.bedrooms} {offer.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}</li>
                <li className="offer__feature offer__feature--adults">Max {offer.maxAdults} {offer.maxAdults === 1 ? 'adult' : 'adults'}</li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{offer.price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              <div className="offer__inside">
                <h2 className="offer__inside-title">What&apos;s inside</h2>
                <ul className="offer__inside-list">
                  {offer.goods.map((good) => <li className="offer__inside-item" key={good}>{good}</li>)}
                </ul>
              </div>
              <div className="offer__host">
                <h2 className="offer__host-title">Meet the host</h2>
                <div className="offer__host-user user">
                  <div className={`offer__avatar-wrapper user__avatar-wrapper${offer.host.isPro ? ' offer__avatar-wrapper--pro' : ''}`}>
                    <img className="offer__avatar user__avatar" src={offer.host.avatarUrl} width="74" height="74" alt="Host avatar" />
                  </div>
                  <span className="offer__user-name">{offer.host.name}</span>
                  {offer.host.isPro && <span className="offer__user-status">Pro</span>}
                </div>
                <div className="offer__description">
                  <p className="offer__text">{offer.description}</p>
                </div>
              </div>
              <section className="offer__reviews reviews">
                <ReviewsList reviews={currentReviews} />
                {isAuthorized && <CommentForm key={offer.id} offerId={offer.id} />}
              </section>
            </div>
          </div>
          <Map city={offer.city} offers={mapOffers} activeOfferId={offer.id} className="offer__map map" />
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">Other places in the neighbourhood</h2>
            <OffersList offers={currentNearbyOffers} variant="near-places" />
          </section>
        </div>
      </main>
    </div>
  );
}

function LoadedOfferPage({ id, isAuthorized }: LoadedOfferPageProps): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();
  const authorizationStatus = useSelector(selectAuthorizationStatus);
  const loadedId = useSelector(selectOfferId);
  const data = useSelector(selectOfferData);
  const error = useSelector(selectOfferError);

  useEffect(() => {
    if (authorizationStatus === AuthorizationStatus.Unknown) {
      return;
    }
    const request = dispatch(fetchOffer(id));
    return () => request.abort();
  }, [authorizationStatus, dispatch, id]);

  if (loadedId !== id || authorizationStatus === AuthorizationStatus.Unknown) {
    return <Spinner />;
  }

  if (error === OfferError.NotFound) {
    return <Navigate to={AppRoute.NotFound} replace />;
  }

  if (!data) {
    return (
      <div className="page">
        <Header />
        {error ? <p role="alert">Could not load the offer. Please try again later.</p> : <Spinner />}
      </div>
    );
  }

  return <OfferContent {...data} isAuthorized={isAuthorized} />;
}

function OfferPage({ isAuthorized }: OfferPageProps): JSX.Element {
  const { id } = useParams();
  return id ? <LoadedOfferPage key={id} id={id} isAuthorized={isAuthorized} /> : <NotFoundPage />;
}

export default OfferPage;
