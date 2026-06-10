import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useAppStore } from '../store/useAppStore';
import { App } from '../App';

// Mock Recharts to avoid JS-DOM dimension rendering errors
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  PieChart: ({ children }: any) => <svg>{children}</svg>,
  Pie: ({ children }: any) => <g>{children}</g>,
  Cell: () => <path />,
  AreaChart: ({ children }: any) => <svg>{children}</svg>,
  Area: () => <path />,
  XAxis: () => <g />,
  YAxis: () => <g />,
  Tooltip: () => <div />,
  BarChart: ({ children }: any) => <svg>{children}</svg>,
  Bar: () => <rect />,
  Legend: () => <div />
}));

// Mock framer-motion since its animations cause delays/asynchronous issues in jsdom tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

describe('App Routing Layout', () => {
  it('renders Landing page by default', () => {
    // Clear user state and ensure loading is resolved
    useAppStore.setState({ user: null, loading: false });
    
    render(<App />);
    
    // Check if landing title exists
    const heading = screen.getByText(/Your actions/i);
    expect(heading).toBeInTheDocument();
  });
});
