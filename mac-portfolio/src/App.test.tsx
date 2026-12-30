import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

afterEach(() => {
  cleanup();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const windows = [
  {
    label: 'Portfolio',
    title: 'Portfolio_Latest_Work.exe',
    content: 'Technical Artifacts',
  },
  { label: 'Resume', title: 'Resume_2026.pdf', content: 'Summary' },
  {
    label: 'Newsletters',
    title: 'Newsletters.txt',
    content: 'LinkedIn Article',
  },
  {
    label: 'Highlights',
    title: 'Yearly_Highlights.log',
    content: 'Yearly Highlights',
  },
];

describe('desktop windows', () => {
  it.each(windows)(
    '$label opens, minimizes, restores, and closes with its content',
    async ({ label, title, content }) => {
      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('button', { name: label }));
      expect(screen.getByText(title)).toBeTruthy();

      const openWindow = screen.getByText(title).closest('.os-window');
      if (!(openWindow instanceof HTMLElement)) {
        throw new Error(`Window not found: ${title}`);
      }
      expect(
        within(openWindow).getAllByText(content).length,
      ).toBeGreaterThan(0);
      await user.click(within(openWindow).getByTitle('Minimize'));
      expect(screen.queryByText(title)).toBeNull();

      await user.click(screen.getByTitle(`Restore ${label}`));
      expect(screen.getByText(title)).toBeTruthy();

      const restoredWindow = screen.getByText(title).closest('.os-window');
      if (!(restoredWindow instanceof HTMLElement)) {
        throw new Error(`Window not restored: ${title}`);
      }
      expect(
        within(restoredWindow).getAllByText(content).length,
      ).toBeGreaterThan(0);
      await user.click(within(restoredWindow).getByTitle('Close'));
      expect(screen.queryByText(title)).toBeNull();
      expect(screen.queryByRole('button', { name: `Restore ${label}` })).toBeNull();
    },
  );

  it('renders the newsletter heading with its icon', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Newsletters' }));

    expect(
      screen.getByRole('heading', { name: /LinkedIn Newsletters & Articles/ }),
    ).toBeTruthy();
  });
});

describe('Spotlight search', () => {
  it('filters folders case-insensitively', async () => {
    const user = userEvent.setup();
    render(<App />);

    const search = screen.getByPlaceholderText(/Spotlight Search/i);
    await user.click(search);
    await user.type(search, 'nEw');

    const dropdown = screen.getByRole('listbox');
    expect(within(dropdown).getByRole('button', { name: 'Newsletters' })).toBeTruthy();
    expect(within(dropdown).queryByRole('button', { name: 'Portfolio' })).toBeNull();
  });

  it('opens the exact folder match when Enter is pressed', async () => {
    const user = userEvent.setup();
    render(<App />);

    const search = screen.getByPlaceholderText(/Spotlight Search/i);
    await user.type(search, 'rEsUmE');
    await user.keyboard('{Enter}');

    expect(screen.getByText('Resume_2026.pdf')).toBeTruthy();
  });

  it('opens Portfolio through the projects alias', async () => {
    const user = userEvent.setup();
    render(<App />);

    const search = screen.getByPlaceholderText(/Spotlight Search/i);
    await user.type(search, 'projects');
    await user.keyboard('{Enter}');

    expect(screen.getByText('Portfolio_Latest_Work.exe')).toBeTruthy();
  });

  it('shows an error when the requested folder does not exist', async () => {
    vi.useFakeTimers();
    render(<App />);

    const search = screen.getByPlaceholderText(/Spotlight Search/i);
    fireEvent.change(search, { target: { value: 'unknown folder' } });
    fireEvent.keyDown(search, { key: 'Enter' });

    expect(screen.getByText('Folder does not exist')).toBeTruthy();
  });
});

describe('content links', () => {
  it('renders project links in a safe new tab', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Portfolio' }));

    const projectLink = screen.getByRole('link', { name: /MoodMatch/ });
    expect(projectLink.getAttribute('href')).toBe(
      'https://github.com/Arshdeepdubey/MoodMatch',
    );
    expect(projectLink.getAttribute('target')).toBe('_blank');
    expect(projectLink.getAttribute('rel')).toContain('noopener');
    expect(projectLink.getAttribute('rel')).toContain('noreferrer');
  });

  it('renders newsletter links in a safe new tab', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Newsletters' }));

    const articleLink = screen.getByRole('link', {
      name: /Architecting a Robust CI\/CD Blueprint/,
    });
    expect(articleLink.getAttribute('href')).toBe(
      'https://www.linkedin.com/pulse/architecting-robust-cicd-blueprint-applications-releases-dubey-hciwc/',
    );
    expect(articleLink.getAttribute('target')).toBe('_blank');
    expect(articleLink.getAttribute('rel')).toContain('noopener');
    expect(articleLink.getAttribute('rel')).toContain('noreferrer');
  });
});

describe('video audio control', () => {
  it('toggles the video mute state', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    const user = userEvent.setup();
    const { container } = render(<App />);

    const video = container.querySelector('video');
    expect(video).toBeTruthy();
    expect(video?.muted).toBe(true);

    await user.click(screen.getByTitle('Toggle Audio'));
    expect(video?.muted).toBe(false);

    await user.click(screen.getByTitle('Toggle Audio'));
    expect(video?.muted).toBe(true);
  });
});
