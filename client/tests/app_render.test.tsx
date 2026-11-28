import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('App full render', () => {
  it('renders without throwing error and shows header', async () => {
    try {
      const { container } = render(<App />);
      console.log('CONTAINER HTML:', container.innerHTML.slice(0, 500));
      expect(screen.getByText(/BreatheWise/i)).toBeDefined();
    } catch (e: any) {
      console.error('RENDER ERROR:', e);
      throw e;
    }
  });
});
