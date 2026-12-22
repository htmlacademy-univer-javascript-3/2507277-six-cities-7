import { useCallback, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import CitiesList from '../../components/cities-list/cities-list';
import Header from '../../components/header/header';
import Map from '../../components/map/map';
import OffersList from '../../components/offers-list/offers-list';
import SortOptions from '../../components/sort-options/sort-options';
import Spinner from '../../components/spinner/spinner';
import { CITIES, CityName, SortType } from '../../const';
import type { AppDispatch } from '../../store';
import { changeCity } from '../../store/action';
import { fetchOffers } from '../../store/api-actions';
import { selectCity, selectCityOffers, selectHasOffersError, selectIsOffersLoading } from '../../store/selectors';
import { Offer } from '../../types/offer';
import { sortOffers } from '../../utils/sort-offers';

function MainPage(): JSX.Element {
  const [sortType, setSortType] = useState(SortType.Popular);
  const [activeOfferId, setActiveOfferId] = useState<Offer['id'] | null>(null);
  const dispatch = useDispatch<AppDispatch>();
  const city = useSelector(selectCity);
  const offers = useSelector(selectCityOffers);
  const isOffersLoading = useSelector(selectIsOffersLoading);
  const hasOffersError = useSelector(selectHasOffersError);
  const sortedOffers = useMemo(() => sortOffers(offers, sortType), [offers, sortType]);
  const isEmpty = offers.length === 0;
  const handleCityChange = useCallback((nextCity: CityName) => {
    setActiveOfferId(null);
    dispatch(changeCity(nextCity));
  }, [dispatch]);

  if (isOffersLoading || hasOffersError) {
    return (
      <div className="page page--gray page--main">
        <Header />
        {isOffersLoading ? <Spinner /> : (
          <main className="container">
            <p role="alert">Could not load rental offers. Please try again.</p>
            <button type="button" onClick={() => void dispatch(fetchOffers())}>Try again</button>
          </main>
        )}
      </div>
    );
  }

  return (
    <div className="page page--gray page--main">
      <Header />

      <main className={`page__main page__main--index${isEmpty ? ' page__main--index-empty' : ''}`}>
        <h1 className="visually-hidden">Cities</h1>
        <CitiesList
          cities={CITIES}
          activeCity={city}
          onCityChange={handleCityChange}
        />
        <div className="cities">
          <div className={`cities__places-container container${isEmpty ? ' cities__places-container--empty' : ''}`}>
            {isEmpty ? (
              <section className="cities__no-places">
                <div className="cities__status-wrapper tabs__content">
                  <b className="cities__status">No places to stay available</b>
                  <p className="cities__status-description">We could not find any property available at the moment in {city}</p>
                </div>
              </section>
            ) : (
              <section className="cities__places places">
                <h2 className="visually-hidden">Places</h2>
                <b className="places__found">{offers.length} places to stay in {city}</b>
                <SortOptions sortType={sortType} onSortChange={setSortType} />
                <OffersList offers={sortedOffers} onActiveOfferChange={setActiveOfferId} />
              </section>
            )}
            <div className="cities__right-section">
              {!isEmpty && <Map city={offers[0].city} offers={offers} activeOfferId={activeOfferId} />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default MainPage;

