import { render, screen } from '@testing-library/react';
import SocialLoginButtons from './components/common/SocialLoginButtons';
import api from './services/api';

jest.mock('./services/api', () => ({ __esModule: true, default: { get: jest.fn() }, API_BASE_URL: '/api' }));

test('shows only customer social sign-in providers enabled by the backend', async () => {
  api.get.mockResolvedValue({ data: { providers: ['google', 'facebook'] } });
  render(<SocialLoginButtons />);
  expect(await screen.findByRole('link', { name: 'Continue with Google' }))
    .toHaveAttribute('href', '/api/auth/social/google');
  expect(screen.queryByRole('link', { name: 'Continue with Facebook' })).toBeNull();
});

test('profile links use the same provider login flow', async () => {
  api.get.mockResolvedValue({ data: { providers: ['google'] } });
  render(<SocialLoginButtons link />);
  expect(await screen.findByRole('link', { name: 'Link Google' }))
    .toHaveAttribute('href', '/api/auth/social/google');
});
