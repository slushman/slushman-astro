// Checks the built site in dist/. Run after `yarn build`: `yarn check:dist`.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const failures = [];
const fail = (msg) => failures.push(msg);

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const htmlFiles = walk(dist).filter((f) => f.endsWith('.html'));
const read = (rel) => (existsSync(join(dist, rel)) ? readFileSync(join(dist, rel), 'utf8') : null);
const unescape = (s) => s.replace(/&#39;|&#x27;|&apos;/g, "'");

// 1. Every internal link resolves to a built file or redirect page.
const resolves = (path) => {
  const clean = path.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return true;
  const candidates = [clean, join(clean, 'index.html'), `${clean}.html`];
  return candidates.some((c) => existsSync(join(dist, c)) && statSync(join(dist, c)).isFile());
};
// Dead before the consultant rework: old blog posts link to category pages that are not built.
const knownDead = new Set(['/category/react-basics/', '/category/job/']);
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  for (const [, href] of html.matchAll(/href="(\/[^"]*)"/g)) {
    if (href.startsWith('//') || knownDead.has(href)) continue;
    if (!resolves(decodeURI(href))) fail(`dead link ${href} in ${file.replace(dist, '')}`);
  }
}

// 2. Retired prices and the public free audit are gone everywhere.
const banned = ['$397/mo', '$497', '$997', '$5,000', '$2,297', '$3,497', '$4,997', '$3,999', '$197', '$1,500', '20% of', 'Free Google Profile audit', 'free Google profile audit', 'free audit'];
for (const file of htmlFiles) {
  const html = unescape(readFileSync(file, 'utf8'));
  for (const s of banned) {
    if (html.includes(s)) fail(`"${s}" found in ${file.replace(dist, '')}`);
  }
}

// 3. Sitemap lists only the stage pages and the entry offer under /services/.
const allowedServices = new Set([
  '/services/get-found/',
  '/services/get-chosen/',
  '/services/get-them-back/',
  '/services/get-found/local-visibility-plan/',
]);
const sitemap = read('sitemap-0.xml');
if (sitemap === null) fail('sitemap-0.xml missing');
else {
  for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const path = new URL(loc).pathname;
    if (path.startsWith('/services/') && !allowedServices.has(path)) fail(`sitemap lists ${path}`);
  }
}

// 4. The entry offer page: both prices, the CTA, consent wording, and matching structured data.
const entryPath = 'services/get-found/local-visibility-plan/index.html';
const entry = read(entryPath);
if (entry === null) fail(`${entryPath} missing`);
else {
  const text = unescape(entry);
  for (const s of ['$297/mo', '$397', '$2,970/yr', 'two months free', 'Get started', 'actual customers', 'Local Visibility Plan']) {
    if (!text.toLowerCase().includes(s.toLowerCase())) fail(`entry page lacks "${s}"`);
  }
  for (const price of [297, 397, 2970]) {
    if (!new RegExp(`"price":\\s*${price}\\b`).test(entry)) fail(`entry page JSON-LD lacks a price of ${price}`);
  }
  if (/missed[- ]call/i.test(text.replace(/What comes next[\s\S]*?<\/p>/i, ''))) fail('entry page still mentions missed-call text back outside "What comes next"');
  const faqQuestions = [...entry.matchAll(/<details class="faq"/g)].length;
  const faqSchemaQuestions = [...entry.matchAll(/"@type":\s*"Question"/g)].length;
  if (faqQuestions && faqQuestions !== faqSchemaQuestions) fail(`entry page shows ${faqQuestions} FAQs but marks up ${faqSchemaQuestions}`);
}

// 5. Retired offer pages are gone, and every stage page invites a conversation.
for (const dir of [
  'services/get-found/google-business-profile',
  'services/get-found/online-advertising',
  'services/get-found/content-marketing',
  'services/get-chosen/website-design',
  'services/get-chosen/website-maintenance',
  'services/get-chosen/missed-call-text-back',
  'services/get-chosen/ai-receptionist',
  'services/get-them-back/loyalty-program',
  'services/get-them-back/win-back-old-leads',
]) {
  const page = read(`${dir}/index.html`);
  if (page !== null && !/http-equiv="refresh"/.test(page)) fail(`${dir}/ is still a real page, not a redirect`);
}
// Old offer URLs redirect: text back goes to the entry offer, everything else to its stage page.
const entryUrl = '/services/get-found/local-visibility-plan/';
const redirects = {
  'services/get-found/google-business-profile': entryUrl,
  'services/get-chosen/missed-call-text-back': '/services/get-chosen/',
  'services/get-found/online-advertising': '/services/get-found/',
  'services/get-found/content-marketing': '/services/get-found/',
  'services/get-chosen/website-design': '/services/get-chosen/',
  'services/get-chosen/website-maintenance': '/services/get-chosen/',
  'services/get-chosen/ai-receptionist': '/services/get-chosen/',
  'services/get-them-back/loyalty-program': '/services/get-them-back/',
  'services/get-them-back/win-back-old-leads': '/services/get-them-back/',
};
for (const [from, to] of Object.entries(redirects)) {
  const page = read(`${from}/index.html`);
  if (page === null) fail(`no redirect page for /${from}/`);
  else if (!page.includes(`url=${to}`) && !page.includes(`url=${to.replace(/\/$/, '')}`)) fail(`/${from}/ does not redirect to ${to}`);
}
for (const stage of ['get-found', 'get-chosen', 'get-them-back']) {
  const page = read(`services/${stage}/index.html`);
  if (page === null) fail(`services/${stage}/ missing`);
  else if (!unescape(page).includes("Let's talk")) fail(`services/${stage}/ lacks "Let's talk"`);
}

// 6. Home page: the method, the entry offer, and a conversation, not a free audit.
const home = read('index.html');
if (home === null) fail('index.html missing');
else {
  const text = unescape(home);
  for (const s of ["Let's talk", 'Local Visibility Plan', 'href="/services/get-found/"', 'href="/services/get-chosen/"', 'href="/services/get-them-back/"', `href="${entryUrl}"`]) {
    if (!text.includes(s)) fail(`home lacks ${s}`);
  }
  for (const s of ['Get a Free', 'Get your free']) {
    if (text.includes(s)) fail(`home still says "${s}"`);
  }
}

if (failures.length) {
  console.error(`FAIL (${failures.length})\n` + failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
console.log('PASS');
