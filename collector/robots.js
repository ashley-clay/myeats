// Follows robots.txt the way search engines do (RFC 9309): the longest matching rule wins, and Allow wins a tie.
export function parseRobots(text, agent = 'myeatsbot') {
  const groups = []; let g = null, open = false;
  for (const raw of String(text).split(/\r?\n/)) {
    const m = raw.replace(/#.*/, '').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/); if (!m) continue; const k = m[1].toLowerCase(), v = m[2];
    if (k === 'user-agent') { if (!open) groups.push(g = { agents: [], rules: [], delay: 0 }); g.agents.push(v.toLowerCase()); open = true; continue; }
    open = false; if (!g) continue;
    if (k === 'crawl-delay') g.delay = +v || 0; else if ((k === 'allow' || k === 'disallow') && v) g.rules.push({ allow: k === 'allow', path: v });
  }
  const mine = groups.filter(x => x.agents.some(a => a !== '*' && agent.startsWith(a))), use = mine.length ? mine : groups.filter(x => x.agents.includes('*'));
  return { rules: use.flatMap(x => x.rules), delay: Math.max(0, ...use.map(x => x.delay)) };
}
const match = (rule, path) => new RegExp('^' + rule.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')).test(path);
export function allowed(robots, url) {
  const u = new URL(url), path = u.pathname + u.search, hit = robots.rules.filter(r => match(r.path, path)).sort((a, b) => b.path.length - a.path.length || b.allow - a.allow)[0];
  return !hit || hit.allow;
}
