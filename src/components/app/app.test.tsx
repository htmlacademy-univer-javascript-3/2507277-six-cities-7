import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthorizationStatus } from '../../const';
import { requireAuthorization } from '../../store/action';
import { makeTestStore } from '../../test-utils/render';
import App from './app';

vi.mock('../../pages/main-page/main-page', () => ({ default: () => <h1>Main page</h1> }));
vi.mock('../../pages/login-page/login-page', () => ({ default: () => <h1>Login page</h1> }));
vi.mock('../../pages/offer-page/offer-page', () => ({ default: () => <h1>Offer page</h1> }));
vi.mock('../../pages/favorites-page/favorites-page', () => ({ default: () => <h1>Favorites page</h1> }));

describe('application routes', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });

  const renderAt = (path: string, authorizationStatus = AuthorizationStatus.NoAuth) => {
    window.history.pushState(null, '', path);
    const store = makeTestStore();
    store.dispatch(requireAuthorization(authorizationStatus));
    render(<Provider store={store}><App /></Provider>);
  };

  it.each([
    ['/', 'Main page'],
    ['/login', 'Login page'],
    ['/offer/123', 'Offer page'],
    ['/missing', '404 Not Found'],
  ])('renders %s', (path, title) => {
    renderAt(path);
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
  });

  it('redirects guests from favorites to login', () => {
    renderAt('/favorites');
    expect(screen.getByRole('heading', { name: 'Login page' })).toBeInTheDocument();
  });

  it('renders favorites for an authorized user', () => {
    renderAt('/favorites', AuthorizationStatus.Auth);
    expect(screen.getByRole('heading', { name: 'Favorites page' })).toBeInTheDocument();
  });
});
