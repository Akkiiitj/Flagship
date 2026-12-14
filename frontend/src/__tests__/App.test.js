import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import App from '../App';

jest.mock('../pages/LoginPage', () => ({
  __esModule: true,
  default: () => <div>Login Page</div>,
}));

test('renders login page on root route', () => {
  render(<App />);
  expect(screen.getByText('Login Page')).toBeInTheDocument();
});