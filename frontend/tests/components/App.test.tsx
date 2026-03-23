import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App';

vi.mock('../../src/adapters/ui/tabs/RoutesTab', () => ({
  default: () => <div>Routes Content</div>,
}));
vi.mock('../../src/adapters/ui/tabs/CompareTab', () => ({
  default: () => <div>Compare Content</div>,
}));
vi.mock('../../src/adapters/ui/tabs/BankingTab', () => ({
  default: () => <div>Banking Content</div>,
}));
vi.mock('../../src/adapters/ui/tabs/PoolingTab', () => ({
  default: () => <div>Pooling Content</div>,
}));

describe('App navigation', () => {
  it('switches visible tab content when a tab is clicked', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('Routes Content')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Compare' }));
    expect(screen.getByText('Compare Content')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Banking' }));
    expect(screen.getByText('Banking Content')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Pooling' }));
    expect(screen.getByText('Pooling Content')).toBeInTheDocument();
  });
});
