// The collector stays out of anything a site asks it to stay out of.
import test from 'node:test'; import assert from 'node:assert/strict'; import { parseRobots, allowed } from '../../collector/robots.js';
const ok = (txt, p) => allowed(parseRobots(txt), 'https://x.edu' + p);
test('disallow and allow', () => { const t = 'User-agent: *\nDisallow: /api\nAllow: /api/open'; assert.equal(ok(t, '/api/menus'), false); assert.equal(ok(t, '/api/open/1'), true); assert.equal(ok(t, '/menus'), true); });
test('everything off', () => assert.equal(ok('User-agent: *\nDisallow: /', '/menu'), false));
test('patterns and query strings', () => { assert.equal(ok('User-agent: *\nDisallow: /*?date=', '/menu?date=1'), false); assert.equal(ok('User-agent: *\nDisallow: /*.json$', '/a.json'), false); assert.equal(ok('User-agent: *\nDisallow: /*.json$', '/a.json5'), true); });
test('a rule for myEats by name wins', () => assert.equal(ok('User-agent: *\nDisallow: /\n\nUser-agent: myEatsBot\nDisallow: /private', '/menu'), true));
test('no robots.txt means yes', () => assert.equal(ok('', '/menu'), true));
test('crawl-delay is kept', () => assert.equal(parseRobots('User-agent: *\nCrawl-delay: 10').delay, 10));
