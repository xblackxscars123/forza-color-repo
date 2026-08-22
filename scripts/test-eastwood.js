const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();

  console.log('Navigating to Eastwood OEM paint search...');
  await page.goto('https://www.eastwood.com/oempaint/search', { waitUntil: 'domcontentloaded', timeout: 60000 });
  
  console.log('Page title:', await page.title());
  console.log('Current URL:', page.url());
  
  const content = await page.content();
  console.log('Page length:', content.length);
  
  if (content.includes('Enable JavaScript and cookies to continue')) {
    console.log('BLOCKED by Cloudflare challenge');
  } else {
    console.log('Page loaded successfully');
  }
  
  await browser.close();
})();
