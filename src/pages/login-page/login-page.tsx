import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppRoute, AuthorizationStatus, CITIES } from '../../const';
import Header from '../../components/header/header';
import Spinner from '../../components/spinner/spinner';
import { AppDispatch } from '../../store';
import { changeCity } from '../../store/action';
import { login } from '../../store/api-actions';
import { selectAuthorizationStatus } from '../../store/selectors';

function LoginPage(): JSX.Element {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [city] = useState(() => CITIES[Math.floor(Math.random() * CITIES.length)]);
  const dispatch = useDispatch<AppDispatch>();
  const authorizationStatus = useSelector(selectAuthorizationStatus);

  if (authorizationStatus === AuthorizationStatus.Auth) {
    return <Navigate to={AppRoute.Main} replace />;
  }

  if (authorizationStatus === AuthorizationStatus.Unknown) {
    return <Spinner />;
  }

  const handleFormSubmit = async () => {
    setIsSubmitting(true);
    setHasError(false);
    try {
      await dispatch(login(formData)).unwrap();
    } catch {
      setHasError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page page--gray page--login">
      <Header showNavigation={false} />

      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>
            <form className="login__form form" onSubmit={(event) => {
              event.preventDefault();
              void handleFormSubmit();
            }}
            >
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="email">E-mail</label>
                <input
                  className="login__input form__input"
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(event) => {
                    const { value } = event.target;
                    setFormData((previous) => ({ ...previous, email: value }));
                  }}
                  required
                  disabled={isSubmitting}
                />
              </div>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="password">Password</label>
                <input
                  className="login__input form__input"
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={(event) => {
                    const { value } = event.target;
                    setFormData((previous) => ({ ...previous, password: value }));
                  }}
                  required
                  disabled={isSubmitting}
                  pattern="(?=.*[A-Za-z])(?=.*[0-9]).+"
                  title="Password must contain at least one letter and one digit"
                />
              </div>
              {hasError && <p role="alert">Could not sign in. Please check your credentials and try again.</p>}
              <button className="login__submit form__submit button" type="submit" disabled={isSubmitting}>Sign in</button>
            </form>
          </section>
          <section className="locations locations--login locations--current">
            <div className="locations__item">
              <Link className="locations__item-link" to={AppRoute.Main} onClick={() => dispatch(changeCity(city))}>
                <span>{city}</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;

