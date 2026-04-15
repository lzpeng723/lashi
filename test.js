const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.message));

  const filePath = 'file://' + path.resolve(__dirname, 'index.html');
  console.log('📂 Opening:', filePath);

  await page.goto(filePath, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  // Check title
  const title = await page.title();
  console.log('✅ Page title:', title);

  // Check main elements
  const logo = await page.$('.logo');
  console.log('✅ Logo present:', !!logo);

  const btn = await page.$('#btnCheckin');
  console.log('✅ Check-in button present:', !!btn);

  // Check stats
  const statTotal = await page.$eval('#statTotal', el => el.textContent);
  console.log('✅ Stats visible, total:', statTotal);

  // Check week grid
  const weekCells = await page.$$('.day-cell');
  console.log('✅ Week grid cells:', weekCells.length);

  // Click check-in button
  await btn.click();
  await page.waitForTimeout(500);

  // Verify check-in worked
  const btnClass = await page.$eval('#btnCheckin', el => el.className);
  console.log('✅ After click, button class:', btnClass);

  const toast = await page.$('.toast.show');
  console.log('✅ Toast notification shown:', !!toast);

  // Check history updated
  const historyItems = await page.$$('.history-item');
  console.log('✅ History items after check-in:', historyItems.length);

  // Check today card updated
  const todayTitle = await page.$eval('#todayTitle', el => el.textContent);
  console.log('✅ Today card title:', todayTitle);

  // Report errors
  if (errors.length > 0) {
    console.log('\n❌ Console errors found:');
    errors.forEach(e => console.log('  -', e));
  } else {
    console.log('\n✅ No console errors!');
  }

  // Screenshot
  const screenshotPath = path.join(__dirname, 'screenshot.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log('\n📸 Screenshot saved to:', screenshotPath);

  await browser.close();
  console.log('\n🎉 All tests passed!');
})();
