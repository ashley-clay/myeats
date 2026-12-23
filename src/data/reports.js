// Food reports from students, shared through GitHub issues labelled "food-report". Free, public, moderated, no server.
// Reading needs no account. Posting for everyone needs a free GitHub account; sharing by link needs nothing.
export const REPO = 'ashley-clay/myeats';
export const KINDS = { found: 'I found free food', has: 'This event has food', low: 'Food is running out', gone: 'Food is gone', canceled: 'The event was canceled', moved: 'The location has changed' };
const LIFE = { found: 6, has: 24, low: 2, gone: 4, canceled: 24, moved: 24 }; // hours a report stays up

/* Issue forms arrive as "### Heading\n\nanswer". */
export function parseIssue(issue, now = Date.now()) {
  const f = {}; for (const [, k, v] of String(issue.body || '').matchAll(/###\s+([^\n]+)\n+([\s\S]*?)(?=\n###\s|$)/g)) f[k.trim().toLowerCase()] = v.trim().replace(/^_No response_$/, '');
  const university = (f.university || '').match(/\(([a-z0-9-]+)\)\s*$/)?.[1] || (/^[a-z0-9-]+$/.test(f.university || '') ? f.university : ''), kind = Object.keys(KINDS).find(k => KINDS[k] === f['what happened?']);
  const at = Date.parse(issue.created_at); if (!university || !kind || !at || !f['where is it?']) return null;
  const until = at + LIFE[kind] * 36e5; if (until < now || issue.state !== 'open') return null;
  const yes = issue.reactions?.['+1'] || 0, no = issue.reactions?.['-1'] || 0; if (no >= 3 && no > yes) return null;
  return { id: 'r' + issue.number, university, kind, place: f['where is it?'].slice(0, 120), about: (f['what is it?'] || '').slice(0, 200), at, until, yes, no, url: issue.html_url, photo: (issue.body.match(/https:\/\/github\.com\/user-attachments\/assets\/[\w-]+/) || [])[0] || '' };
}
let memo = null;
export async function loadReports(id) {
  if (!memo || Date.now() - memo.at > 18e4) {
    const r = await fetch(`https://api.github.com/repos/${REPO}/issues?labels=food-report&state=open&per_page=100`, { headers: { accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error('reports ' + r.status);
    memo = { at: Date.now(), list: (await r.json()).filter(i => !i.pull_request).map(i => parseIssue(i)).filter(Boolean) };
  }
  return memo.list.filter(r => r.university === id);
}
export const postLink = r => `https://github.com/${REPO}/issues/new?${new URLSearchParams({ template: 'food-report.yml', title: `[Food] ${KINDS[r.kind]}: ${r.place}`.slice(0, 120), university: `${r.schoolName} (${r.university})`, what: KINDS[r.kind], where: r.place, about: r.about || '' })}`;
