import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import ForHiring from './index';
import { HIRING } from 'components/HowIllDeliver/content/copy';

function renderSection() {
  return render(
    <MemoryRouter>
      <ForHiring />
    </MemoryRouter>
  );
}

test('reads in the order a hiring manager needs: resume, tools, proof, online, On AI', () => {
  renderSection();
  const titles = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
  const order = [HIRING.documents.title, HIRING.tools.title, 'Proof', 'Online', 'On AI'];
  const positions = order.map((title) => titles.findIndex((text) => text.startsWith(title)));
  expect(positions.every((position) => position >= 0)).toBe(true);
  expect([...positions].sort((a, b) => a - b)).toEqual(positions);
});

test('leaves the projects to the showcase above it', () => {
  renderSection();
  expect(screen.queryByRole('link', { name: /See all projects/ })).toBeNull();
});

test('the resume downloads, and the longer PDFs are linked under it', () => {
  renderSection();
  expect(screen.getByRole('link', { name: /Download resume/ })).toHaveAttribute('href', HIRING.documents.resume.pdf);
  HIRING.documents.more.forEach(({ label, href }) => {
    expect(screen.getByRole('link', { name: new RegExp(label.replace(/[()]/g, '\\$&')) })).toHaveAttribute('href', href);
  });
});

test('the profile cards show the profile pictures', () => {
  const { container } = renderSection();
  const avatars = Array.from(container.querySelectorAll('img')).map((img) => img.getAttribute('src'));
  expect(avatars).toContain(HIRING.online.linkedin.avatar);
  expect(avatars).toContain(HIRING.online.github.avatar);
});

test('On AI is its own statement', () => {
  renderSection();
  const block = screen.getByRole('region', { name: 'On AI' });
  expect(block).toHaveTextContent(HIRING.onAi.text);
});
