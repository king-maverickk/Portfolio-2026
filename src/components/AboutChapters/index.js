import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import cn from 'classnames';
import { Link } from 'react-router-dom';

import {
  CHAPTERS,
  END_LINKS,
  EXTRAS,
  HINT,
  LABEL,
  NAME,
  OPEN_HINT,
  SUBTITLE,
} from './copy';
import {
  LAYOUTS,
  LIGHT,
  P_END,
  P_START,
  cardState,
  chapterDistance,
  fitCardHeight,
  homeRect,
  nameState,
  photoState,
  progressToP,
} from './motion';
import styles from './index.module.scss';

// The About section: your name, then four chapters. Scrolling pulls each
// chapter's picture out of the dark, a white card builds under it, and once
// read the whole card shrinks back to its spot. At the end your name returns,
// and clicking a small card grows it back. All words and media: copy.js.
// All the positions and timing: motion.js.

// Screens narrower than this, or taller than they are wide, get the phone board.
const PHONE_BELOW = 760;
// How large the board may grow on big screens.
const MAX_SCALE = 1.25;
// Scroll distance per chapter, as a share of the screen height.
const STEP_VH = 80;
// How long a small card takes to grow back (and to go home again), in ms.
const GROW_MS = 650;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => (
    typeof window !== 'undefined'
      && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ));

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (event) => setReduced(event.matches);
    setReduced(query.matches);
    if (query.addEventListener) {
      query.addEventListener('change', update);
      return () => query.removeEventListener('change', update);
    }
    query.addListener(update);
    return () => query.removeListener(update);
  }, []);

  return reduced;
}

// Internal paths go through the router; anchors and files stay plain links.
function SmartLink({ href, className, children, download, tabIndex }) {
  if (href.startsWith('/') && !download) {
    return <Link className={className} to={href} tabIndex={tabIndex}>{children}</Link>;
  }
  return (
    <a className={className} href={href} download={download || undefined} tabIndex={tabIndex}>
      {children}
    </a>
  );
}

SmartLink.propTypes = {
  href: PropTypes.string.isRequired,
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
  download: PropTypes.bool,
  tabIndex: PropTypes.number,
};

const shownLinks = (links) => links.filter((link) => link.href);

// Where the pinned stage's scroll starts (relative to the screen top) and how
// far it runs. The section's top and bottom padding is just breathing room.
function scrollTrack(root) {
  const rect = root.getBoundingClientRect();
  const style = window.getComputedStyle(root);
  const padTop = parseFloat(style.paddingTop) || 0;
  const padBottom = parseFloat(style.paddingBottom) || 0;
  return {
    top: rect.top + padTop,
    total: rect.height - padTop - padBottom - window.innerHeight,
  };
}

// Frames a chapter's picture or clip. `zoom` crops in from `position`, so a
// screen recording can lose its browser edges.
function mediaStyle({ position, zoom }) {
  if (!zoom) return { objectPosition: position };
  return { objectPosition: position, transform: `scale(${zoom})`, transformOrigin: position };
}

function Chips({ chips }) {
  return chips.map(({ lead, text }) => (
    <span className={styles.chip} key={`${lead}-${text}`}>
      <span className={styles.chipLead}>{lead}</span>
      {text}
    </span>
  ));
}

// --- The moving version -----------------------------------------------------

function Stage({ className }) {
  const rootRef = useRef(null);
  const videoRefs = useRef([]);
  const growRef = useRef({ raf: 0, from: 0 });
  const openedAt = useRef(0);

  const [layoutName, setLayoutName] = useState('desktop');
  const [scale, setScale] = useState(1);
  const [p, setP] = useState(P_START);
  const [open, setOpen] = useState(-1);
  const [grow, setGrow] = useState(0);
  // How tall each card's words are, so every card fits its own content.
  const textRefs = useRef([]);
  const [textHeights, setTextHeights] = useState([]);

  const layout = LAYOUTS[layoutName];

  // Board size: phone or desktop, scaled to fit the screen.
  useLayoutEffect(() => {
    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const name = w < PHONE_BELOW || w / h < 0.8 ? 'phone' : 'desktop';
      const board = LAYOUTS[name];
      setLayoutName(name);
      setScale(Math.min(w / board.width, h / board.height, MAX_SCALE));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Measure the words (again whenever fonts, pictures or the layout change).
  useLayoutEffect(() => {
    const measure = () => {
      const next = textRefs.current.map((node) => (node ? node.offsetHeight : 0));
      setTextHeights((prev) => (
        prev.length === next.length && prev.every((h, i) => h === next[i]) ? prev : next
      ));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    textRefs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, [layoutName]);

  // Grow a small card back (to 1), or send it home again (to 0).
  const animateGrow = useCallback((to, index) => {
    const state = growRef.current;
    cancelAnimationFrame(state.raf);
    if (index !== undefined) setOpen(index);
    const start = performance.now();
    const from = state.from;
    const step = (now) => {
      const k = Math.min(1, (now - start) / GROW_MS);
      const e = k < 0.5 ? 4 * k * k * k : 1 - ((-2 * k + 2) ** 3) / 2;
      state.from = from + (to - from) * e;
      setGrow(state.from);
      if (k < 1) state.raf = requestAnimationFrame(step);
      else if (to === 0) setOpen(-1);
    };
    state.raf = requestAnimationFrame(step);
  }, []);

  const close = useCallback(() => {
    if (growRef.current.from > 0 || open >= 0) animateGrow(0);
  }, [animateGrow, open]);

  // Scroll drives everything.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const root = rootRef.current;
      if (!root) return;
      const { top, total } = scrollTrack(root);
      if (total <= 0) return;
      setP(progressToP(-top / total));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Scrolling away from an opened card sends it home.
  useEffect(() => {
    if (open < 0) return undefined;
    const onScroll = () => {
      if (Math.abs(window.scrollY - openedAt.current) > 40) close();
    };
    const onKey = (event) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  useEffect(() => () => cancelAnimationFrame(growRef.current.raf), []);

  // Only the clip in focus plays.
  useEffect(() => {
    CHAPTERS.forEach((chapter, index) => {
      const video = videoRefs.current[index];
      if (!video) return;
      const near = Math.abs(chapterDistance(p, index, open, grow)) < 0.6;
      if (near && video.paused) video.play().catch(() => {});
      if (!near && !video.paused) video.pause();
    });
  }, [p, open, grow]);

  const openChapter = (index) => {
    openedAt.current = window.scrollY;
    animateGrow(1, index);
  };

  // Tabbing to a chapter's link scrolls that chapter into focus.
  const scrollToChapter = (index) => {
    const root = rootRef.current;
    if (!root || open >= 0) return;
    const track = scrollTrack(root);
    const t = (index - P_START) / (P_END - P_START);
    const top = track.top + window.scrollY + t * track.total;
    if (Math.abs(window.scrollY - top) > 4) window.scrollTo({ top, behavior: 'smooth' });
  };

  const name = nameState(p, grow);
  const atEnd = name.end > 0.5 && open < 0;
  const { card, photo, dock, text } = layout;
  const cardBox = { left: card.left, top: card.top, width: card.width, height: card.height };
  const origin = `${dock.x - card.left}px ${dock.y - card.top}px`;

  return (
    <section
      ref={rootRef}
      className={cn(styles.root, className)}
      style={{ '--steps': P_END - P_START, '--step-vh': STEP_VH }}
      aria-labelledby="about-name"
    >
      {/* Clicking anywhere while a card is open sends it home (links still work). */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div
        className={styles.stage}
        onClick={(event) => {
          if (open >= 0 && !event.target.closest('a')) close();
        }}
      >
        <div className={styles.glow} aria-hidden="true" />

        <div
          className={cn(styles.board, styles[layoutName])}
          style={{
            width: layout.width,
            height: layout.height,
            transform: `translate(-50%, -50%) scale(${scale})`,
          }}
        >
          {/* The small name steps aside while the big one is showing. */}
          <div className={styles.label} aria-hidden="true">
            <span>{LABEL}</span>
            <span className={styles.labelName} style={{ opacity: 1 - name.opacity }}>{NAME}</span>
          </div>

          {/* Your name, first and last. */}
          <div
            className={styles.name}
            style={{ opacity: name.opacity, transform: `scale(${name.scale})` }}
          >
            <h2 id="about-name" className={styles.nameTitle}>{NAME}</h2>
            <p className={styles.nameSub}>{SUBTITLE}</p>
          </div>

          <div
            className={styles.end}
            style={{ opacity: name.end, pointerEvents: atEnd ? 'auto' : 'none' }}
            aria-hidden={atEnd ? undefined : true}
          >
            <div className={styles.endLinks}>
              {shownLinks(END_LINKS).map((link) => (
                <SmartLink
                  key={link.label}
                  className={styles.endLink}
                  href={link.href}
                  download={link.download}
                  tabIndex={atEnd ? 0 : -1}
                >
                  {link.label}
                </SmartLink>
              ))}
            </div>
            <p className={styles.endHint}>{OPEN_HINT}</p>
          </div>

          {/* Photos that only drift. */}
          {EXTRAS.map((extra, index) => {
            const spot = layout.extras[index];
            if (!spot) return null;
            const w = spot.w || photo.width;
            const h = spot.h || photo.height;
            const sway = p * 24 * (index % 2 ? 1 : -1);
            return (
              <div
                key={extra.src}
                className={styles.float}
                style={{
                  width: w,
                  height: h,
                  zIndex: 2,
                  transform: `translate(${spot.x - w / 2}px, ${spot.y - h / 2 - sway}px) scale(${spot.s})`,
                }}
                aria-hidden="true"
              >
                <div
                  className={cn(styles.picture, styles.drift, spot.bare && styles.bare)}
                  style={{
                    '--r': `${spot.r}deg`,
                    animationDelay: `${-index * 2.1}s`,
                    filter: `brightness(${spot.b || LIGHT.extra}) saturate(${LIGHT.colour}) blur(${spot.blur ?? 2.5}px)`,
                  }}
                >
                  <img src={extra.src} alt="" loading="lazy" decoding="async" />
                </div>
              </div>
            );
          })}

          {CHAPTERS.map((chapter, index) => {
            const home = layout.homes[index];
            const d = chapterDistance(p, index, open, grow);
            const pic = photoState(d, home, layout);
            const c = cardState(d, home, layout);
            const group = `translate(${c.shiftX}px, ${c.shiftY}px) scale(${c.scale})`;
            const topRadius = photo.radius + (card.radius - photo.radius) * pic.merged;
            const bottomRadius = photo.radius * (1 - pic.merged);
            const mask = `linear-gradient(#000 45%, rgb(0 0 0 / ${pic.fade}))`;
            const [chipsIn, titleIn, bodyIn] = c.lines;
            const box = { ...cardBox, height: fitCardHeight(layout, textHeights[index]) };

            return (
              <React.Fragment key={chapter.id}>
                {/* The white card, built under the picture. */}
                <div
                  className={styles.cardGroup}
                  style={{
                    ...box,
                    zIndex: c.zCard,
                    transformOrigin: origin,
                    transform: group,
                    filter: `brightness(${c.brightness})`,
                  }}
                  aria-hidden="true"
                >
                  <div
                    className={styles.cardFace}
                    style={{
                      borderRadius: card.radius,
                      opacity: c.built,
                      transform: `scale(${c.scaleX}, ${c.scaleY})`,
                    }}
                  />
                </div>

                {/* The picture. */}
                <div
                  className={styles.float}
                  style={{
                    width: photo.width,
                    height: photo.height,
                    zIndex: pic.z,
                    transform: `translate(${pic.x - photo.width / 2}px, ${pic.y - photo.height / 2}px) scale(${pic.scale})`,
                  }}
                  aria-hidden="true"
                >
                  <div
                    className={cn(styles.picture, pic.drifting && styles.drift)}
                    style={{
                      '--r': `${home.r}deg`,
                      rotate: `${pic.rotate}deg`,
                      animationDelay: `${-index * 1.7}s`,
                      borderRadius: `${topRadius}px ${topRadius}px ${bottomRadius}px ${bottomRadius}px`,
                      boxShadow: pic.flat ? 'none' : undefined,
                      filter: `brightness(${pic.brightness}) saturate(${pic.saturate}) blur(${pic.blur}px)`,
                      WebkitMaskImage: mask,
                      maskImage: mask,
                    }}
                  >
                    {chapter.media.video ? (
                      <video
                        ref={(node) => { videoRefs.current[index] = node; }}
                        src={chapter.media.video}
                        poster={chapter.media.img}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        tabIndex={-1}
                        style={mediaStyle(chapter.media)}
                      />
                    ) : (
                      <img
                        src={chapter.media.img}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        style={mediaStyle(chapter.media)}
                      />
                    )}
                  </div>
                </div>

                {/* The words. */}
                <article
                  className={styles.cardText}
                  style={{
                    ...box,
                    zIndex: c.zText,
                    transformOrigin: origin,
                    transform: group,
                    filter: `brightness(${c.brightness})`,
                    pointerEvents: c.inFocus ? 'auto' : 'none',
                  }}
                  aria-labelledby={`about-${chapter.id}`}
                  onFocus={() => scrollToChapter(index)}
                >
                  <div
                    className={styles.chips}
                    style={{ opacity: chipsIn, transform: `translateY(${(1 - chipsIn) * 14}px)` }}
                  >
                    <Chips chips={chapter.chips} />
                  </div>
                  <div
                    ref={(node) => { textRefs.current[index] = node; }}
                    className={styles.text}
                    style={{ left: text.left, top: text.top, width: text.width }}
                  >
                    <h3
                      id={`about-${chapter.id}`}
                      className={styles.title}
                      style={{ opacity: titleIn, transform: `translateY(${(1 - titleIn) * 14}px)` }}
                    >
                      {chapter.title}
                    </h3>
                    <div style={{ opacity: bodyIn, transform: `translateY(${(1 - bodyIn) * 14}px)` }}>
                      <p className={styles.body}>{chapter.body}</p>
                      {chapter.link && chapter.link.href && (
                        <SmartLink className={styles.cardLink} href={chapter.link.href}>
                          {chapter.link.label}
                          <span aria-hidden="true"> →</span>
                        </SmartLink>
                      )}
                    </div>
                  </div>
                </article>
              </React.Fragment>
            );
          })}

          {/* At the end, each small card is a button that grows it back. */}
          {atEnd && CHAPTERS.map((chapter, index) => {
            const rect = homeRect(layout.homes[index], layout, fitCardHeight(layout, textHeights[index]));
            return (
              <button
                key={chapter.id}
                type="button"
                className={styles.homeButton}
                style={rect}
                aria-label={`Open ${chapter.tab}`}
                onClick={(event) => {
                  event.stopPropagation();
                  openChapter(index);
                }}
              />
            );
          })}

          <p className={styles.hint} style={{ opacity: name.hint }} aria-hidden="true">{HINT}</p>
        </div>
      </div>
    </section>
  );
}

Stage.propTypes = { className: PropTypes.string };

// --- The still version (reduced motion) ----------------------------------------

function Still({ className }) {
  return (
    <section className={cn(styles.still, className)} aria-labelledby="about-name">
      <p className={styles.stillLabel}>{LABEL}</p>
      <h2 id="about-name" className={styles.stillName}>{NAME}</h2>
      <p className={styles.stillSub}>{SUBTITLE}</p>

      <div className={styles.stillCards}>
        {CHAPTERS.map((chapter) => (
          <article className={styles.stillCard} key={chapter.id} aria-labelledby={`about-${chapter.id}`}>
            <div className={styles.stillPhoto}>
              <img src={chapter.media.img} alt="" loading="lazy" decoding="async" style={{ objectPosition: chapter.media.position }} />
              <div className={styles.chips}>
                <Chips chips={chapter.chips} />
              </div>
            </div>
            <div className={styles.stillText}>
              <h3 id={`about-${chapter.id}`} className={styles.title}>{chapter.title}</h3>
              <p className={styles.body}>{chapter.body}</p>
              {chapter.link && chapter.link.href && (
                <SmartLink className={styles.cardLink} href={chapter.link.href}>
                  {chapter.link.label}
                  <span aria-hidden="true"> →</span>
                </SmartLink>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className={styles.stillLinks}>
        {shownLinks(END_LINKS).map((link) => (
          <SmartLink key={link.label} className={styles.endLink} href={link.href} download={link.download}>
            {link.label}
          </SmartLink>
        ))}
      </div>
    </section>
  );
}

Still.propTypes = { className: PropTypes.string };

function AboutChapters({ className }) {
  const reduced = usePrefersReducedMotion();
  return reduced ? <Still className={className} /> : <Stage className={className} />;
}

AboutChapters.propTypes = { className: PropTypes.string };

export default AboutChapters;
