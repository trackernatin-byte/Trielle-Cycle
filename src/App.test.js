import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Trielle Cycle app', () => {
  render(<App />);
  const linkElement = screen.getByText(/Trielle Cycle/i);
  expect(linkElement).toBeInTheDocument();
});
