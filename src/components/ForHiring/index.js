import React, { useState } from 'react';
import PropTypes from 'prop-types';
import cn from 'classnames';

import { HIRING } from 'components/HowIllDeliver/content/copy';
import { Hello } from 'components/HowIllDeliver/content/HiringManagerSheet';
import Documents from 'components/HowIllDeliver/content/Documents';
import ProfileCards from 'components/HowIllDeliver/content/ProfileCards';
import Scenarios from 'components/HowIllDeliver/content/Scenarios';
import SheetBox from 'components/HowIllDeliver/content/SheetBox';
import { DraftTag } from 'components/HowIllDeliver/content/Blocks';
import resume from 'components/HowIllDeliver/Resume/resumeData';
import ix from 'components/HowIllDeliver/content/index.module.scss';
import sx from 'components/HowIllDeliver/content/freelanceSheet.module.scss';
import hx from 'components/HowIllDeliver/content/hiringSheet.module.scss';
import styles from './index.module.scss';

// The hiring-manager content, straight on the home page instead of behind the
// "(hiring manager)" tag, on the dark page itself (the .onDark rules in the
// sheet stylesheets make it legible). The same pieces as the sheet
// (HowIllDeliver/content), in the order a hiring manager reads:
//
//   hello sentence → resume and open letter → languages & tools
//   → Proof → Online → On AI → Roles / Working with me / Still learning
//
// The projects sit just above this, in ProjectShowcase.
// The words are in HowIllDeliver/content/copy.js (HIRING). The tools come
// from the resume (Resume/resumeData.js) so the two never disagree.

// A titled block that sits straight on the paper.
function Block({ id, title, caption, draft, children }) {
  return (
    <section className={hx.block} aria-labelledby={`${id}-title`}>
      <div className={hx.blockHead}>
        <h3 className={hx.blockTitle} id={`${id}-title`}>
          {title}
          {draft && <DraftTag />}
        </h3>
        {caption && <span className={hx.blockCaption}>{caption}</span>}
      </div>
      {children}
    </section>
  );
}

Block.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  caption: PropTypes.string,
  draft: PropTypes.bool,
  children: PropTypes.node
};

function Tools() {
  const { title, caption } = HIRING.tools;
  return (
    <Block id="for-hiring-tools" title={title} caption={caption}>
      <dl className={styles.tools}>
        {resume.skills.map(({ label, text }) => (
          <div className={styles.toolRow} key={label}>
            <dt>{label}</dt>
            <dd>
              <ul className={styles.chips}>
                {text.split(/[;,]\s*/).filter(Boolean).map((item) => (
                  <li className={styles.chip} key={item}>{item}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Block>
  );
}

// Label on the left, a line or two on the right (as in the sheet).
function Rows({ rows }) {
  return (
    <dl className={hx.rows}>
      {rows.map(({ label, text, draft }) => (
        <div className={hx.row} key={label}>
          <dt>
            {label}
            {draft && <DraftTag />}
          </dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

Rows.propTypes = {
  rows: PropTypes.arrayOf(PropTypes.shape({
    label: PropTypes.string.isRequired,
    text: PropTypes.string.isRequired,
    draft: PropTypes.bool
  })).isRequired
};

const BOXES = ['roles', 'working', 'learning'];

function ForHiring({ className }) {
  const { documents, proof, online, onAi, roles, workingWithMe, stillLearning } = HIRING;
  const [open, setOpen] = useState(() => Object.fromEntries(BOXES.map((key) => [key, false])));

  const boxProps = (key, { title, teaser, draft }) => ({
    id: `for-hiring-${key}`,
    title,
    teaser,
    draft,
    open: open[key],
    onToggle: () => setOpen((current) => ({ ...current, [key]: !current[key] }))
  });

  return (
    <section id="hiring" className={cn(styles.root, className)} aria-labelledby="for-hiring-title">
      <div className={cn(styles.content, hx.sheet, hx.onDark, sx.onDark, ix.onDark)}>
        <header className={styles.opening}>
          <h2 className={styles.eyebrow} id="for-hiring-title">{HIRING.title}</h2>
          <Hello />
        </header>

        <div className={styles.documents}>
          <Documents />
          {documents.more && documents.more.length > 0 && (
            <ul className={styles.moreLinks}>
              {documents.more.map(({ label, href }) => (
                <li key={href}>
                  <a className={styles.more} href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                    <span aria-hidden="true"> ↗</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Tools />

        <Block id="for-hiring-proof" title={proof.title} caption={proof.teaser} draft={proof.draft}>
          <Scenarios scenarios={proof.scenarios} />
        </Block>

        <Block id="for-hiring-online" title={online.title} caption={online.teaser}>
          <ProfileCards />
        </Block>

        <Block id="for-hiring-ai" title={onAi.title}>
          <p className={styles.statement}>{onAi.text}</p>
        </Block>

        <div className={hx.stack}>
          <SheetBox {...boxProps('roles', roles)}>
            <Rows rows={roles.items} />
          </SheetBox>
          <SheetBox {...boxProps('working', workingWithMe)}>
            <Rows rows={workingWithMe.rows} />
          </SheetBox>
          <SheetBox {...boxProps('learning', stillLearning)}>
            <Rows rows={stillLearning.rows} />
          </SheetBox>
        </div>
      </div>
    </section>
  );
}

ForHiring.propTypes = {
  className: PropTypes.string
};

export default ForHiring;
