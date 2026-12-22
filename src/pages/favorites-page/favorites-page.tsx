import { useEffect, useRef } from 'react';
import Header from '../../components/header/header';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import OffersList from '../../components/offers-list/offers-list';
import { AppRoute, CityName } from '../../const';
import { AppDispatch } from '../../store';
import { changeCity } from '../../store/action';
import { fetchFavorites } from '../../store/api-actions';
import { selectFavoriteOffers, selectFavoritesError, selectFavoritesLoading, selectPendingFavoriteIds } from '../../store/selectors';
import Spinner from '../../components/spinner/spinner';

function FavoritesPage(): JSX.Element {
  const offers = useSelector(selectFavoriteOffers);
  const dispatch = useDispatch<AppDispatch>();
  const isLoading = useSelector(selectFavoritesLoading);
  const hasError = useSelector(selectFavoritesError);
  const pendingIds = useSelector(selectPendingFavoriteIds);
  const hasRequested = useRef(false);
  useEffect(() => {
    if (!hasRequested.current && pendingIds.length === 0) {
      hasRequested.current = true;
      void dispatch(fetchFavorites());
    }
  }, [dispatch, pendingIds.length]);
  const isEmpty = offers.length === 0;
  const cities = [...new Set(offers.map((offer) => offer.city.name))];

  if (isLoading || hasError) {
    return (
      <div className="page">
        <Header />
        {isLoading ? <Spinner /> : (
          <main className="container">
            <p role="alert">Could not load favorites.</p>
            <button type="button" onClick={() => void dispatch(fetchFavorites())}>Try again</button>
          </main>
        )}
      </div>
    );
  }

  return (
    <div className={`page${isEmpty ? ' page--favorites-empty' : ''}`}>
      <Header />

      <main className={`page__main page__main--favorites${isEmpty ? ' page__main--favorites-empty' : ''}`}>
        <div className="page__favorites-container container">
          <section className={`favorites${isEmpty ? ' favorites--empty' : ''}`}>
            {isEmpty ? (
              <>
                <h1 className="visually-hidden">Favorites (empty)</h1>
                <div className="favorites__status-wrapper">
                  <b className="favorites__status">Nothing yet saved.</b>
                  <p className="favorites__status-description">Save properties to narrow down search or plan your future trips.</p>
                </div>
              </>
            ) : (
              <>
                <h1 className="favorites__title">Saved listing</h1>
                <ul className="favorites__list">
                  {cities.map((city) => (
                    <li className="favorites__locations-items" key={city}>
                      <div className="favorites__locations locations locations--current">
                        <div className="locations__item">
                          <Link className="locations__item-link" to={AppRoute.Main} onClick={() => dispatch(changeCity(city as CityName))}>
                            <span>{city}</span>
                          </Link>
                        </div>
                      </div>
                      <OffersList offers={offers.filter((offer) => offer.city.name === city)} variant="favorites" />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>
      </main>
      <footer className="footer container">
        <Link className="footer__logo-link" to={AppRoute.Main}>
          <img className="footer__logo" src={`${import.meta.env.BASE_URL}img/logo.svg`} alt="6 cities logo" width="64" height="33" />
        </Link>
      </footer>
    </div>
  );
}

export default FavoritesPage;

