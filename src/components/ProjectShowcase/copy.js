// The project showcase straight under the hero: one row per project, its name
// big with an arrow, and a strip of pictures under it. On a phone each project
// shrinks to one big picture with the name and a small arrow under it.
//
// EVERY FIELD of a project:
//
//   project   an id from Projects/projects.js. The name and the link come
//             from there, so the two never disagree.
//   name, to  instead of `project`, for a row that isn't one project page
//             (Unfinished Works goes to the Unfinished section of /projects).
//             A `name` next to a `project` renames it here only.
//   cover     which tile (counting from 0) is the big picture on a phone.
//   tiles     the strip, left to right. Each tile is:
//               shape  how big it is in the strip (sizes are SHAPES in
//                      index.js):
//                        wide  a big landscape picture
//                        band  a short landscape picture
//                        tall  a portrait picture
//                        slim  a small, narrow portrait picture
//                        phone a tall phone screen
//               src    the picture (a file in public/assets/…). Leave it out
//                      and the tile is a coloured block until you have one.
//               alt    what's in the picture, for screen readers.
//               label  a note written on a coloured block ("Mobile view"),
//                      so you know what goes there. Ignored once it has a src.
//               tone   1 to 5: the block's colour. Leave it out to cycle.
//               position  optional CSS object-position for the crop,
//                         e.g. 'top' or '30% 50%'.

export const SHOWCASE = {
  // Read by screen readers only: the section has no visible heading.
  title: 'Selected projects',

  projects: [
    {
      project: 'photos-by-alex',
      cover: 1,
      tiles: [
        { shape: 'wide', src: '/assets/Lab/GalleryCard/posters/2026-sandman.jpg', alt: 'Gallery cards', label: 'Gallery cards' },
        { shape: 'slim', src: '/assets/Lab/LiveEventsHover/home_guitar_lady.png', alt: 'A guitarist on the home page' },
        { shape: 'tall', src: '/assets/Lab/PhotosByAlexNav/wedding_page_cover.png', alt: 'Wedding portfolio page' },
        { shape: 'band', src: '/assets/Lab/GalleryCard/posters/2026-three-lions-boxing.jpg', alt: 'Three Lions boxing album' },
        { shape: 'band', src: '/assets/Home/project_alex_floating_nav.webp', alt: 'Floating navigation' }
      ]
    },
    {
      project: 'living-histories',
      cover: 1,
      tiles: [
        { shape: 'phone', label: 'Mobile view', tone: 1 },
        { shape: 'band', src: '/assets/Home/lh_medallists_on_stage.webp', alt: 'The medallists on stage at Microsoft', label: 'Award photo' },
        { shape: 'tall', src: '/assets/Home/lh_team_medals.webp', alt: 'Team Plus+Plus with their medals' },
        { shape: 'tall', src: '/assets/Home/project_living_histories.webp', alt: 'Choosing an event in the app', position: 'left top' },
        { shape: 'wide', src: '/assets/Home/lh_everyone_at_microsoft.webp', alt: 'Everyone at Microsoft South Africa' }
      ]
    },
    {
      name: 'Unfinished Works',
      to: '/projects#unfinished',
      cover: 1,
      tiles: [
        { shape: 'tall', src: '/assets/Unfinished/entelect/shelf-workshop-poster.webp', alt: 'Entelect Challenge workshop poster' },
        { shape: 'wide', src: '/assets/Home/project_guitar.webp', alt: 'Virtual Guitar' },
        { shape: 'slim', tone: 3 },
        { shape: 'band', src: '/assets/Home/project_milk_and_honey.webp', alt: 'Milk & Honey TV' },
        { shape: 'tall', tone: 5 }
      ]
    }
  ]
};

export default SHOWCASE;
