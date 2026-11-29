const { chromium, devices } = require('playwright');
const OUT = process.env.SCREENS_DIR || './screens/';
const BASE = 'http://localhost:3000';
const MAIL = 'http://127.0.0.1:54324';

async function code(email, after) {
  for (let i = 0; i < 40; i++) {
    const r = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent('to:' + email)}`)).json();
    const msg = (r.messages || []).find((x) => new Date(x.Created).getTime() >= after - 2000);
    if (msg) {
      const m = await (await fetch(`${MAIL}/api/v1/message/${msg.ID}`)).json();
      const c = (m.Text || m.HTML).match(/\b(\d{6})\b/);
      if (c) return c[1];
    }
    await new Promise((res) => setTimeout(res, 500));
  }
  throw new Error('no code for ' + email);
}

async function login(page, email) {
  await page.goto(BASE + '/login');
  await page.fill('#email', email);
  const t0 = Date.now();
  await page.click('button:has-text("שלחו לי קישור כניסה")');
  const c = await code(email, t0);
  await page.fill('#code', c);
  await page.click('button:has-text("כניסה")');
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
  await page.waitForLoadState('networkidle');
}

(async () => {
  const browser = await chromium.launch();
  const shot = async (page, name) => page.screenshot({ path: OUT + name + '.png', fullPage: true });

  const desk = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, locale: 'he-IL' });
  const p = await desk.newPage();
  await p.goto(BASE); await shot(p, '01-home-desktop');
  await p.goto(BASE + '/therapists'); await shot(p, '02-therapists');
  const mob = await browser.newContext({ ...devices['iPhone 13'], locale: 'he-IL' });
  const m = await mob.newPage();
  await m.goto(BASE); await shot(m, '03-home-mobile');

  const email = `new${Date.now()}@ifeelyou.test`;
  await login(m, email);
  await m.goto(BASE + '/start');
  await m.fill('#name', 'יונתן לוי');
  await m.fill('#phone', '050-7654321');
  for (const cb of await m.$$('input[type=checkbox]')) await cb.check();
  await m.click('button:has-text("המשך לשאלון")');
  await m.waitForSelector('text=על מה היית רוצה לדבר?');
  await shot(m, '04-intake-topic-mobile');
  await m.click('button:has-text("לחץ וחרדה")');
  await m.click('button:has-text("די הרבה")');
  await m.click('button[role=radio]:has-text("לא משנה לי")');
  await m.click('button[role=radio]:has-text("לא משנה לי")');
  await m.click('button:has-text("ערב")');
  await m.click('button:has-text("המשך")');
  await m.fill('#desc', 'קשה לי להירדם מאז שחזרתי מהמילואים, המחשבות לא עוזבות.');
  await m.getByRole('radio', { name: 'לא', exact: true }).click();
  await m.click('button:has-text("להציג מטפלים מתאימים")');
  m.on('pageerror', (e) => console.log('PAGEERR', e.message)); m.on('console', (c) => c.type()==='error' && console.log('CONSOLE', c.text()));
  await m.waitForURL(/start\/match/);
  await shot(m, '05-match-mobile');
  await m.locator('button[aria-pressed]').first().click();
  await m.check('[role=dialog] input[type=checkbox]');
  await m.screenshot({ path: OUT + '06-confirm-mobile.png' });
  await m.click('button:has-text("לקבוע את הפגישה")');
  await m.waitForURL(/\/me/);
  await m.waitForLoadState('networkidle');
  await shot(m, '07-me-mobile');
  const who = await m.locator('p.muted', { hasText: 'עם ' }).first().innerText();
  console.log('booked:', who);

  const a = await desk.newPage();
  await login(a, 'admin@ifeelyou.test');
  await a.goto(BASE + '/admin'); await shot(a, '08-admin');

  const tctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, locale: 'he-IL' });
  const t = await tctx.newPage();
  const map = { 'רונית': 'ronit', 'ערן': 'eran', 'נעה': 'noa', 'פיני': 'pini', 'אורנה': 'orna', 'אורן': 'oren' };
  const first = Object.keys(map).find((k) => who.includes(k)) || 'ערן';
  await login(t, `${map[first]}@ifeelyou.test`);
  await t.goto(BASE + '/therapist'); await shot(t, '09-therapist');
  await t.goto(BASE + '/therapist/availability'); await shot(t, '10-availability');

  await browser.close();
  console.log('ok');
})().catch((e) => { console.error(e); process.exit(1); });
