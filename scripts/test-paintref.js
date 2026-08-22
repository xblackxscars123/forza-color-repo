const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();

  console.log('Navigating to PaintRef...');
  await page.goto('http://paintref.com/cgi-bin/paintdetail.cgi?gmcode=WA628D', { waitUntil: 'domcontentloaded', timeout: 60000 });
  
  console.log('Page title:', await page.title());
  console.log('Current URL:', page.url());
  
  const content = await page.content();
  console.log('Page length:', content.length);
  
  if (content.includes('Bot Verification')) {
    console.log('BLOCKED by bot verification');
  } else if (content.includes('WA628D')) {
    console.log('Page loaded successfully');
  } else {
    console.log('Unexpected content');
  }
  
  await browser.close();
})();
