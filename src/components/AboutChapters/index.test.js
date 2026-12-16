import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import AboutChapters from './index';
import { CHAPTERS, END_LINKS, NAME } from './copy';
import {
  LAYOUTS,
  cardState,
  chapterDistance,
  fitCardHeight,
  nameState,
  photoState,
  progressToP,
} from './motion';

const renderSection = () => render(
  <MemoryRouter>
    <AboutChapters />
  </MemoryRouter>,
);

// Plain functions, not jest.fn(): the test setup resets mocks between tests.
const setReducedMotion = (matches) => {
  window.matchMedia = (query) => ({
    matches: matches && query.includes('reduce'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  });
};

beforeEach(() => setReducedMotion(false));

describe('motion', () => {
  test('each card fits its words, but never gets shorter than its picture', () => {
    const { desktop, phone } = LAYOUTS;
    expect(fitCardHeight(desktop, 0)).toBe(desktop.card.height);
    expect(fitCardHeight(desktop, 200)).toBe(desktop.text.top + 200 + desktop.card.padBottom);
    expect(fitCardHeight(phone, 120)).toBe(phone.text.top + 120 + phone.card.padBottom);
    expect(fitCardHeight(phone, 1)).toBeGreaterThanOrEqual(phone.photo.height);
  });

  test('scroll runs from the name, through each chapter, back to the name', () => {
    expect(progressToP(0)).toBeCloseTo(-1, 5);
    expect(progressToP(1)).toBeCloseTo(4, 5);
    expect(nameState(progressToP(0), 0).opacity).toBe(1);
    expect(nameState(1, 0).opacity).toBe(0);
    expect(nameState(progressToP(1), 0).opacity).toBe(1);
  });

  test('a chapter in focus has its picture docked and its card built', () => {
    const layout = LAYOUTS.desktop;
    const home = layout.homes[1];
    const pic = photoState(0, home, layout);
    const card = cardState(0, home, layout);

    expect(pic.x).toBe(layout.dock.x);
    expect(pic.y).toBe(layout.dock.y);
    expect(pic.scale).toBe(1);
    expect(card.built).toBe(1);
    expect(card.inFocus).toBe(true);
  });

  test('once read, the whole card shrinks back to its spot instead of fading', () => {
    const layout = LAYOUTS.desktop;
    const home = layout.homes[0];
    const card = cardState(1, home, layout);
    const pic = photoState(1, home, layout);

    expect(card.built).toBe(1);
    expect(card.scale).toBeCloseTo(layout.homeScale);
    expect(card.shiftX + layout.dock.x).toBeCloseTo(home.x);
    expect(card.shiftY + layout.dock.y).toBeCloseTo(home.y);
    expect(pic.x).toBe(home.x);
    expect(card.inFocus).toBe(false);
  });

  test('an opened card grows back into focus at the end', () => {
    expect(chapterDistance(4, 1, 1, 1)).toBe(0);
    expect(chapterDistance(4, 1, 1, 0)).toBe(1);
    expect(chapterDistance(4, 1, -1, 1)).toBe(3);
  });
});

describe('AboutChapters', () => {
  test('every chapter title and its link are on the page', () => {
    renderSection();

    CHAPTERS.forEach((chapter) => {
      expect(screen.getByRole('heading', { name: chapter.title })).toBeInTheDocument();
      if (chapter.link && chapter.link.href) {
        expect(screen.getByRole('link', { name: new RegExp(chapter.link.label) }))
          .toHaveAttribute('href', chapter.link.href);
      }
    });
    expect(screen.getByRole('heading', { level: 2, name: NAME })).toBeInTheDocument();
  });

  test('end links with no address are left out', () => {
    renderSection();

    END_LINKS.forEach((link) => {
      const found = screen.queryByText(link.label, { selector: 'a' });
      if (link.href) expect(found).toBeInTheDocument();
      else expect(found).not.toBeInTheDocument();
    });
  });

  test('at the end, clicking a small card grows it back', async () => {
    renderSection();

    // Pretend the section has been scrolled to its very end.
    const section = screen.getByRole('region', { name: NAME });
    Object.defineProperty(section, 'getBoundingClientRect', {
      value: () => ({ top: -4000, height: 4000 + window.innerHeight }),
    });
    act(() => {
      fireEvent.scroll(window);
    });

    const button = await screen.findByRole('button', { name: `Open ${CHAPTERS[1].tab}` });
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /^Open / })).not.toBeInTheDocument();
    });
  });

  test('with reduced motion, the chapters are a still list of cards', () => {
    setReducedMotion(true);
    const { container } = renderSection();

    expect(container.querySelectorAll('article')).toHaveLength(CHAPTERS.length);
    expect(container.querySelector('video')).toBeNull();
  });
});
