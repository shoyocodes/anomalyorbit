import puppeteer from 'puppeteer';
try {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.toString()));
  await page.goto('http://localhost:5174');
  await new Promise(r => setTimeout(r, 3000));
  await browser.close();
} catch (e) { console.error('SCRIPT ERROR:', e.toString()); }
