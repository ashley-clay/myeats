// The school directory. scripts/build.mjs packs universities/*/config.json into universities.json.
import LIST from './universities.json';
export const UNIVERSITIES = LIST;
export const byId = id => LIST.find(u => u.id === id) || null;
export const STATUS = {
  verified: ['Fully verified', 'Live menus and campus events both work.'],
  partial: ['Partly connected', 'One of menus or events works. The other is still open.'],
  'awaiting-authorization': ['Waiting for permission', 'The school’s systems ask automated readers to stay out, so myEats does.'],
  unavailable: ['No open source found', 'No public menu or event feed that myEats can read yet.']
};
export const live = part => part?.status === 'verified';
