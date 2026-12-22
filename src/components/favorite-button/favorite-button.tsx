import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AppRoute, AuthorizationStatus } from '../../const';
import { AppDispatch, RootState } from '../../store';
import { fetchFavorites, toggleFavorite } from '../../store/api-actions';
import { selectAuthorizationStatus, selectFavoritesLoading, selectPendingFavoriteIds } from '../../store/selectors';

type FavoriteButtonProps = {
  id: string;
  isFavorite: boolean;
  variant?: 'card' | 'offer';
};

function FavoriteButton({ id, isFavorite, variant = 'card' }: FavoriteButtonProps): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const authorizationStatus = useSelector(selectAuthorizationStatus);
  const isPending = useSelector((state: RootState) => selectPendingFavoriteIds(state).includes(id));
  const isLoading = useSelector(selectFavoritesLoading);
  const [hasError, setHasError] = useState(false);
  const prefix = variant === 'card' ? 'place-card' : 'offer';
  const size = variant === 'card' ? { width: 18, height: 19 } : { width: 31, height: 33 };

  const handleClick = async () => {
    if (authorizationStatus !== AuthorizationStatus.Auth) {
      navigate(AppRoute.Login);
      return;
    }

    setHasError(false);
    try {
      await dispatch(toggleFavorite({ id, isFavorite: !isFavorite })).unwrap();
      void dispatch(fetchFavorites());
    } catch {
      setHasError(true);
    }
  };

  return (
    <>
      <button
        className={`${prefix}__bookmark-button button${isFavorite ? ` ${prefix}__bookmark-button--active` : ''}`}
        type="button"
        disabled={isPending || isLoading || authorizationStatus === AuthorizationStatus.Unknown}
        aria-pressed={isFavorite}
        onClick={() => void handleClick()}
      >
        <svg className={`${prefix}__bookmark-icon`} {...size}>
          <use xlinkHref="#icon-bookmark"></use>
        </svg>
        <span className="visually-hidden">{isFavorite ? 'In bookmarks' : 'To bookmarks'}</span>
      </button>
      {hasError && <span role="alert">Could not update favorites.</span>}
    </>
  );
}

export default FavoriteButton;
