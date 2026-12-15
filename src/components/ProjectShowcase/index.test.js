import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import ProjectShowcase, { SHAPES, showcaseRows } from './index';
import SHOWCASE from './copy';

function renderSection() {
  return render(
    <MemoryRouter>
      <ProjectShowcase />
    </MemoryRouter>
  );
}

test('shows Photos by Alex, Living Histories and Unfinished Works, in that order', () => {
  renderSection();
  const names = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
  expect(names).toEqual([expect.stringMatching(/Photos by Alex/i), 'Living Histories', 'Unfinished Works']);
});

test('each name line links to its project, and Unfinished Works to its section', () => {
  renderSection();
  const section = screen.getByRole('region', { name: SHOWCASE.title });
  expect(within(section).getByRole('link', { name: /Photos by Alex/i })).toHaveAttribute('href', '/projects/photos-by-alex');
  expect(within(section).getByRole('link', { name: 'Living Histories' })).toHaveAttribute('href', '/projects/living-histories');
  expect(within(section).getByRole('link', { name: 'Unfinished Works' })).toHaveAttribute('href', '/projects#unfinished');
  // One link per project: the phone cover isn't a second one.
  expect(within(section).getAllByRole('link')).toHaveLength(SHOWCASE.projects.length);
});

test('every project points somewhere, and every tile has a known shape', () => {
  showcaseRows().forEach(({ name, to, tiles, cover }) => {
    expect(name).toBeTruthy();
    expect(to).toBeTruthy();
    expect(tiles[cover]).toBeDefined();
    tiles.forEach(({ shape }) => expect(SHAPES).toHaveProperty(shape));
  });
});

test('a tile without a picture is a coloured block carrying its note', () => {
  const { container } = renderSection();
  expect(container).toHaveTextContent('Mobile view');
  const pictures = Array.from(container.querySelectorAll('ul img'));
  const withSrc = SHOWCASE.projects.flatMap(({ tiles }) => tiles).filter(({ src }) => src);
  expect(pictures).toHaveLength(withSrc.length);
});
