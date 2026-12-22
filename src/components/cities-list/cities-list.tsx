import { memo } from 'react';
import { CityName } from '../../const';

type CitiesListProps = {
  cities: readonly CityName[];
  activeCity: CityName;
  onCityChange: (city: CityName) => void;
};

const CitiesList = memo(({ cities, activeCity, onCityChange }: CitiesListProps): JSX.Element => (
  <div className="tabs">
    <section className="locations container">
      <ul className="locations__list tabs__list">
        {cities.map((city) => (
          <li className="locations__item" key={city}>
            <a
              className={`locations__item-link tabs__item${city === activeCity ? ' tabs__item--active' : ''}`}
              href="#"
              aria-current={city === activeCity ? 'true' : undefined}
              onClick={(event) => {
                event.preventDefault();
                onCityChange(city);
              }}
            >
              <span>{city}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  </div>
));

CitiesList.displayName = 'CitiesList';
export default CitiesList;
