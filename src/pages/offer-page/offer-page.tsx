import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { useParams } from 'react-router-dom';
import CommentForm from '../../components/comment-form/comment-form';
import Map from '../../components/map/map';
import OffersList from '../../components/offers-list/offers-list';
import ReviewsList from '../../components/reviews-list/reviews-list';
import NotFoundPage from '../not-found-page/not-found-page';
import { Offer, OfferDetails } from '../../types/offer';
import { Review } from '../../types/review';
import Header from '../../components/header/header';
import Spinner from '../../components/spinner/spinner';
import { api } from '../../store';

type OfferPageProps = {
  isAuthorized: boolean;
};

type OfferData = {
  offer: OfferDetails;
  reviews: Review[];
  nearbyOffers: Offer[];
};

type OfferContentProps = OfferData & OfferPageProps;

function OfferContent({ offer, reviews: currentReviews, nearbyOffers, isAuthorized }: OfferContentProps): JSX.Element {
  const currentNearbyOffers = nearbyOffers.slice(0, 3);

  return (
    <div className="page">
      <Header isAuthorized={isAuthorized} />

      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {offer.images.slice(0, 6).map((image) => (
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
                <button className={`offer__bookmark-button button${offer.isFavorite ? ' offer__bookmark-button--active' : ''}`} type="button">
                  <svg className="offer__bookmark-icon" width="31" height="33">
                    <use xlinkHref="#icon-bookmark"></use>
                  </svg>
                  <span className="visually-hidden">{offer.isFavorite ? 'In bookmarks' : 'To bookmarks'}</span>
                </button>
              </div>
              <div className="offer__rating rating">
                <div className="offer__stars rating__stars">
                  <span style={{ width: `${Math.round(offer.rating) * 20}%` }}></span>
                  <span className="visually-hidden">Rating</span>
                </div>
                <span className="offer__rating-value rating__value">{offer.rating}</span>
              </div>
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">{offer.type}</li>
                <li className="offer__feature offer__feature--bedrooms">{offer.bedrooms} Bedrooms</li>
                <li className="offer__feature offer__feature--adults">Max {offer.maxAdults} adults</li>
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
                {isAuthorized && <CommentForm key={offer.id} />}
              </section>
            </div>
          </div>
          <Map city={offer.city} offers={[...currentNearbyOffers, offer]} activeOfferId={offer.id} className="offer__map map" />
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

function LoadedOfferPage({ id, isAuthorized }: OfferPageProps & { id: string }): JSX.Element {
  const [data, setData] = useState<OfferData | null>(null);
  const [error, setError] = useState<'not-found' | 'network' | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };

    Promise.all([
      api.get<OfferDetails>(`/offers/${id}`, options),
      api.get<Offer[]>(`/offers/${id}/nearby`, options),
      api.get<Review[]>(`/comments/${id}`, options),
    ]).then(([offerResponse, nearbyResponse, reviewsResponse]) => {
      if (!controller.signal.aborted) {
        setData({
          offer: offerResponse.data,
          nearbyOffers: nearbyResponse.data,
          reviews: reviewsResponse.data,
        });
      }
    }).catch((requestError: unknown) => {
      if (!controller.signal.aborted) {
        setError(isAxiosError(requestError) && requestError.response?.status === 404 ? 'not-found' : 'network');
      }
    });

    return () => controller.abort();
  }, [id]);

  if (error === 'not-found') {
    return <NotFoundPage />;
  }

  if (!data) {
    return (
      <div className="page">
        <Header isAuthorized={isAuthorized} />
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
