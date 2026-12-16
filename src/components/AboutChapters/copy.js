import React from 'react';

import InlineImg from 'components/InlineImg';

// Everything the About section says, links to and shows lives in this file.
// Change the words here; index.js only handles the motion.
//
// MEDIA: the pictures and clips below are placeholders. Most are borrowed from
// elsewhere on the site (public/assets/Home), plus your notebook and the
// Freeform icon (public/assets/About). Swap any of them for better ones later:
// change the path and keep the same shape. A chapter `video` plays when its
// card is in focus; `img` shows while the clip loads and when someone has
// reduced motion turned on. `position` picks which part of the picture shows,
// and an optional `zoom` (e.g. 1.25) crops in from there.
//
// LINKS: any link with an empty `href` is simply not shown.
//
// `draft: true` marks words Claude wrote as stand-ins (the chips). Rewrite or
// delete them freely.

const HOME = '/assets/Home';
const ABOUT = '/assets/About';

export const LABEL = 'about';
export const NAME = 'About Motheo';
export const SUBTITLE = 'Sketch, screen, motion.';
export const HINT = 'Scroll to pull a chapter out of the dark';
export const OPEN_HINT = 'Click a card to open it again';

// Shown under your name at the end of the section.
export const END_LINKS = [
  { label: 'Say hi', href: '#contact' },
  // Put your résumé PDF in public/ and add its path here, e.g.
  // '/assets/About/motheo-moleko-resume.pdf'. Empty = no button.
  { label: 'Résumé', href: '', download: true },
];

// The photos that only drift in the background, in the same order as the
// `extras` positions in motion.js (the last two are your notebook and
// Freeform, which sit beside the My Craft chapter).
export const EXTRAS = [
  { src: `${HOME}/project_living_histories.webp` },
  { src: `${HOME}/project_alex_floating_nav.webp` },
  { src: `${HOME}/project_guitar.webp` },
  { src: `${HOME}/project_milk_and_honey.webp` },
  { src: `${ABOUT}/notebook.png`, alt: '' },
  { src: `${ABOUT}/freeform.png`, alt: '' },
];

// The four chapters, in scroll order. Each one waits in the dark at the
// matching `homes` position in motion.js.
export const CHAPTERS = [
  {
    id: 'design-and-code',
    tab: 'Design & code',
    title: 'Design and code, both',
    chips: [
      { lead: '01', text: 'Design & code' },
      { lead: '6', text: 'languages', draft: true },
      { lead: 'UI', text: 'motion + front end', draft: true },
    ],
    media: {
      img: `${HOME}/my-face.png`,
      video: `${HOME}/demo_GalleryCard.mp4`,
      position: 'center 85%',
      zoom: 1.25,
    },
    link: { label: 'See my projects', href: '/projects' },
    body: (
      <>
        I speak six <InlineImg src={`${HOME}/about_speech_bubble.png`} ratio={1.2} after=",">languages</InlineImg>{' '}
        plus <InlineImg src={`${HOME}/about_design_wheel.png`} ratio={1}>design</InlineImg>{' '}
        and <InlineImg src={`${HOME}/about_code_chip.png`} ratio={1.5} after=".">code</InlineImg>{' '}
        I started in code and followed my eye toward design, so{' '}
        <b>every project gets a look built around what it needs to do.</b>
      </>
    ),
  },
  {
    id: 'my-path',
    tab: 'My Path',
    title: 'I learned by building',
    chips: [
      { lead: '02', text: 'My Path' },
      { lead: '6 yrs', text: 'self-taught', draft: true },
      { lead: '3rd', text: 'Microsoft hackathon', draft: true },
    ],
    media: { img: `${HOME}/lh_team_medals.webp`, position: 'center 35%' },
    link: { label: 'Read the Living Histories story', href: '/projects/living-histories' },
    body: (
      <>
        Six years ago I <b>taught myself to code</b>: full-stack apps,{' '}
        <InlineImg src={`${HOME}/about_azure_logo.png`} ratio={1} after=",">cloud</InlineImg>{' '}
        and DevOps. In 2025 I placed{' '}
        <InlineImg src={`${HOME}/about_bronze_medal.png`} ratio={1}>3rd</InlineImg>{' '}
        at a <b>Microsoft hackathon</b> with an AI app that turns history into geotagged podcast shorts.
      </>
    ),
  },
  {
    id: 'my-craft',
    tab: 'My Craft',
    title: 'References, then a notebook',
    chips: [
      { lead: '03', text: 'My Craft' },
      { lead: '✎', text: 'notebook', draft: true },
      { lead: '◎', text: 'references', draft: true },
    ],
    media: {
      img: `${HOME}/about_references.png`,
      video: `${HOME}/sketch_Freeform_Sketches.mp4`,
      position: 'center',
    },
    link: { label: 'Visit the Lab', href: '/lab' },
    body: (
      <>
        I collect <InlineImg src={`${HOME}/about_references.png`} ratio={1.3} after=":">references</InlineImg>{' '}
        layouts, colour combinations and interactions I can’t stop thinking about. In a{' '}
        <InlineImg src={`${HOME}/about_notebook_collage.png`} ratio={1.4}>notebook</InlineImg>{' '}
        I work out how I’d rebuild them. <b>The ones that leave the page get everything I’ve got.</b>
      </>
    ),
  },
  {
    id: 'community',
    tab: 'Community',
    title: 'If it isn’t there, I build it',
    chips: [
      { lead: '04', text: 'Community' },
      { lead: 'HCG', text: 'founder', draft: true },
      { lead: '2×', text: 'a week', draft: true },
    ],
    media: { img: `${HOME}/project_hcg_what_we_make.png`, position: 'center top' },
    link: { label: 'About Hamilton Creative Group', href: '/projects/hamilton-creative-group' },
    body: (
      <>
        Hamilton is a small city, so I started <b>Hamilton Creative Group</b> for designers, developers,
        animators and other digital{' '}
        <InlineImg src={`${HOME}/about_hcg_mouse.png`} ratio={2.2} after=".">creatives</InlineImg>{' '}
        We now meet twice a week.
      </>
    ),
  },
];
