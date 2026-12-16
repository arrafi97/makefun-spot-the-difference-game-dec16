// The five cases of Detective Duo, in campaign order. Each case is a
// hand-drawn picture pair with ten planted differences; finishing a
// case earns up to three stars and unlocks the next one.
import * as observatory from './art-observatory.js';
import * as aquarium from './art-aquarium.js';
import * as clockmaker from './art-clockmaker.js';
import * as winterPost from './art-winter-post.js';
import * as glasshouse from './art-glasshouse.js';

export const SCENES = [
  {
    id: 'observatory',
    name: 'Case 1 · Star Hill Observatory',
    short: 'Observatory',
    blurb: 'Someone rearranged the night sky. Find all 10 changes.',
    seconds: 180,
    draw: observatory.draw,
    diffs: observatory.diffs,
  },
  {
    id: 'aquarium',
    name: 'Case 2 · The Coral Aquarium',
    short: 'Aquarium',
    blurb: 'The tank was tampered with after closing time.',
    seconds: 180,
    draw: aquarium.draw,
    diffs: aquarium.diffs,
  },
  {
    id: 'clockmaker',
    name: "Case 3 · The Clockmaker's Workshop",
    short: 'Clockmaker',
    blurb: 'Every clock tells a story. Ten details disagree.',
    seconds: 200,
    draw: clockmaker.draw,
    diffs: clockmaker.diffs,
  },
  {
    id: 'winter',
    name: 'Case 4 · The Winter Post Office',
    short: 'Winter Post',
    blurb: 'A parcel went missing in the snow. Spot 10 changes.',
    seconds: 200,
    draw: winterPost.draw,
    diffs: winterPost.diffs,
  },
  {
    id: 'glasshouse',
    name: 'Case 5 · The Fern House',
    short: 'Glasshouse',
    blurb: 'The final case: something moved among the ferns.',
    seconds: 220,
    draw: glasshouse.draw,
    diffs: glasshouse.diffs,
  },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs.length, 0);
