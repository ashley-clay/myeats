// The school directory. scripts/build.mjs packs universities/*/config.json into universities.json.
import LIST from './universities.json';
export const UNIVERSITIES = LIST;
export const byId = id => LIST.find(u => u.id === id) || null;
export const STATUS = {
  verified: ['Fully verified', 'Live menus and campus events both work.'],
  partial: ['Partly connected', 'One of menus or events works.'],
  unavailable: ['No open source found', 'No public menu or event feed that myEats can read yet.']
};
export const live = part => part?.status === 'verified';
