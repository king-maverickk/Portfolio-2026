import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import cn from 'classnames';

import { findProject } from 'components/Projects/projects';
import SHOWCASE from './copy';
import styles from './index.module.scss';

// Straight under the hero: Photos By Alex, Living Histories, Unfinished Works.
//
//   Desktop and tablet: the name big on the left, an arrow on the right, and a
//   strip of mixed-size pictures under it.
//   Phone (under 768px): one big landscape picture per project, with the name
//   and a small arrow under it.
//
// Look only for now: no motion. The words and pictures are in ./copy.js.

// How big each tile shape is in the strip. `grow` is its share of the row's
// width; `ratio` is width / height. Together they set the uneven heights.
export const SHAPES = {
  wide: { grow: 3, ratio: '4 / 3' },
  band: { grow: 2.3, ratio: '16 / 10' },
  tall: { grow: 1.6, ratio: '3 / 4' },
  slim: { grow: 1.05, ratio: '2 / 3' },
  phone: { grow: 1.35, ratio: '9 / 16' }
};

const TONE_COUNT = 5;

// Fills in the name and link from Projects/projects.js.
export function showcaseRows(projects = SHOWCASE.projects) {
  return projects.map((row) => {
    const project = row.project ? findProject(row.project) : null;
    return {
      ...row,
      key: row.project || row.to,
      name: row.name || (project && project.name),
      to: row.to || (project && `/projects/${project.id}`)
    };
  });
}

// The hand-drawn arrow from the sketch: a line into an open triangle.
function Arrow({ className }) {
  return (
    <svg className={className} viewBox="0 0 48 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M1 12h26" />
      <path d="M27 3.5 46 12 27 20.5Z" />
    </svg>
  );
}

Arrow.propTypes = {
  className: PropTypes.string
};

// One picture, or a coloured block when there isn't one yet.
function Tile({ tile, index, className }) {
  const { shape, src, alt, label, tone, position } = tile;
  const { ratio } = SHAPES[shape] || SHAPES.band;
  const style = {
    '--ratio': ratio,
    '--tone': `var(--showcase-tone-${tone || (index % TONE_COUNT) + 1})`
  };

  return (
    <div className={cn(styles.tile, !src && styles.tileEmpty, className)} style={style}>
      {src ? (
        <img
          className={styles.media}
          src={src}
          alt={alt || ''}
          loading="lazy"
          decoding="async"
          style={position ? { objectPosition: position } : undefined}
        />
      ) : (
        label && <span className={styles.tileLabel} aria-hidden="true">{label}</span>
      )}
    </div>
  );
}

Tile.propTypes = {
  tile: PropTypes.shape({
    shape: PropTypes.oneOf(Object.keys(SHAPES)).isRequired,
    src: PropTypes.string,
    alt: PropTypes.string,
    label: PropTypes.string,
    tone: PropTypes.number,
    position: PropTypes.string
  }).isRequired,
  index: PropTypes.number.isRequired,
  className: PropTypes.string
};

function ShowcaseRow({ name, to, tiles, cover = 0 }) {
  const id = `showcase-${to.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}`;
  const coverTile = tiles[cover] || tiles[0];

  return (
    <article className={styles.project} aria-labelledby={id}>
      {/* Phone only: the one big picture, above the name. */}
      {coverTile && (
        <div className={styles.cover} aria-hidden="true">
          <Tile tile={{ ...coverTile, alt: '' }} index={cover} className={styles.coverTile} />
        </div>
      )}

      <Link className={styles.head} to={to}>
        <h3 className={styles.name} id={id}>{name}</h3>
        <Arrow className={styles.arrow} />
      </Link>

      {/* Desktop and tablet: the strip of pictures. */}
      <ul className={styles.strip}>
        {tiles.map((tile, index) => (
          <li className={styles.stripItem} key={tile.src || `${tile.shape}-${index}`} style={{ '--grow': (SHAPES[tile.shape] || SHAPES.band).grow }}>
            <Tile tile={tile} index={index} />
          </li>
        ))}
      </ul>
    </article>
  );
}

ShowcaseRow.propTypes = {
  name: PropTypes.string.isRequired,
  to: PropTypes.string.isRequired,
  tiles: PropTypes.arrayOf(PropTypes.object).isRequired,
  cover: PropTypes.number
};

function ProjectShowcase({ className }) {
  return (
    <section id="work" className={cn(styles.root, className)} aria-labelledby="showcase-title">
      <h2 className={styles.srOnly} id="showcase-title">{SHOWCASE.title}</h2>
      <div className={styles.content}>
        {showcaseRows().map(({ key, ...row }) => (
          <ShowcaseRow key={key} {...row} />
        ))}
      </div>
    </section>
  );
}

ProjectShowcase.propTypes = {
  className: PropTypes.string
};

export default ProjectShowcase;
