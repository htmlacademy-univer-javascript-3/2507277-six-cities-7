import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppRoute, AuthorizationStatus } from '../../const';
import { AppDispatch } from '../../store';
import { logout } from '../../store/api-actions';
import { selectAuthorizationStatus, selectFavoriteCount, selectUser } from '../../store/selectors';

type HeaderProps = {
  showNavigation?: boolean;
};

const Header = memo(({ showNavigation = true }: HeaderProps): JSX.Element => {
  const dispatch = useDispatch<AppDispatch>();
  const isAuthorized = useSelector(selectAuthorizationStatus) === AuthorizationStatus.Auth;
  const user = useSelector(selectUser);
  const favoritesCount = useSelector(selectFavoriteCount);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);

  const handleLogoutClick = async () => {
    setIsLoggingOut(true);
    setLogoutError(false);
    try {
      await dispatch(logout()).unwrap();
    } catch {
      setLogoutError(true);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header__wrapper">
          <div className="header__left">
            <Link className="header__logo-link" to={AppRoute.Main}>
              <img className="header__logo" src={`${import.meta.env.BASE_URL}img/logo.svg`} alt="6 cities logo" width="81" height="41" />
            </Link>
          </div>
          {showNavigation && (
            <nav className="header__nav">
              <ul className="header__nav-list">
                <li className="header__nav-item user">
                  <Link className="header__nav-link header__nav-link--profile" to={isAuthorized ? AppRoute.Favorites : AppRoute.Login}>
                    <div className="header__avatar-wrapper user__avatar-wrapper">
                      {user && <img className="user__avatar" src={user.avatarUrl} alt="User avatar" width="20" height="20" />}
                    </div>
                    {isAuthorized ? (
                      <>
                        <span className="header__user-name user__name">{user?.email}</span>
                        <span className="header__favorite-count">{favoritesCount}</span>
                      </>
                    ) : <span className="header__login">Sign in</span>}
                  </Link>
                </li>
                {isAuthorized && (
                  <li className="header__nav-item">
                    <button className="header__nav-link button" type="button" disabled={isLoggingOut} onClick={() => void handleLogoutClick()}>
                      <span className="header__signout">Sign out</span>
                    </button>
                  </li>
                )}
              </ul>
              {logoutError && <p role="alert">Could not sign out. Please try again.</p>}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
});

Header.displayName = 'Header';
export default Header;
