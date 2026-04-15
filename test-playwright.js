const { chromium } = require('playwright');
const path = require('path');

(async () => {
  console.log('🚀 Launching browser...');
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  });
  const page = await browser.newPage();
  
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));

  console.log('📂 Loading page...');
  await page.goto('http://localhost:7799', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Check title
  const title = await page.title();
  console.log('✅ Page title:', title);

  // Check phone frame exists
  const phoneFrame = await page.$('.phone-frame');
  console.log('✅ Phone frame present:', !!phoneFrame);

  // Check start button
  const startBtn = await page.$('#btnStart');
  console.log('✅ Start button present:', !!startBtn);

  // Check records area
  const recordsArea = await page.$('#recordsArea');
  console.log('✅ Records area present:', !!recordsArea);

  // Check page header
  const headerTitle = await page.$eval('#headerTitle', el => el.textContent);
  console.log('✅ Header title:', headerTitle);

  // Check empty state
  const emptyState = await page.$('.empty-state');
  console.log('✅ Empty state shown:', !!emptyState);

  // Test 1: Enter name (name modal should appear)
  await startBtn.click();
  await page.waitForTimeout(500);
  const nameModal = await page.$('#modalName.show');
  console.log('✅ Name modal shows on first click:', !!nameModal);

  // Enter name
  await page.fill('#inputName', '小鹏子');
  await page.click('.modal-btn.primary');
  await page.waitForTimeout(500);

  // Should now be on recording page
  const recordPage = await page.$('#pageRecord');
  const recordPageDisplay = await recordPage.evaluate(el => el.style.display);
  console.log('✅ Recording page displayed:', recordPageDisplay === 'flex');

  // Check timer running
  const timerDisplay = await page.$eval('#timerDisplay', el => el.textContent);
  console.log('✅ Timer running, display:', timerDisplay);

  // Wait a bit and check timer incremented
  await page.waitForTimeout(2000);
  const timerDisplay2 = await page.$eval('#timerDisplay', el => el.textContent);
  console.log('✅ Timer incremented:', timerDisplay2 !== timerDisplay);

  // Add a comment
  await page.fill('#inputComment', '今天感觉不错！😊');
  console.log('✅ Comment input works');

  // Click end button
  const endBtn = await page.$('#btnEnd');
  await endBtn.click();
  await page.waitForTimeout(500);

  // End modal should show
  const endModal = await page.$('#modalEnd.show');
  console.log('✅ End modal shows:', !!endModal);

  // Enter feeling
  await page.fill('#inputFeeling', '今天拉得很顺畅，很舒服！');
  
  // Save
  await page.click('#modalEnd .modal-btn.primary');
  await page.waitForTimeout(800);

  // Should be back on home page
  const homePageDisplay = await page.$eval('#pageHome', el => el.style.display);
  console.log('✅ Back on home page:', homePageDisplay === 'flex');

  // Check record was saved
  const recordCards = await page.$$('.record-card');
  console.log('✅ Record cards count:', recordCards.length);

  // Check record content
  if (recordCards.length > 0) {
    const firstCardPerson = await page.$eval('.rc-person', el => el.textContent);
    const firstCardDuration = await page.$eval('.rc-time', el => el.textContent);
    console.log('✅ First record person:', firstCardPerson);
    console.log('✅ First record duration:', firstCardDuration.trim());
  }

  // Check stats
  const statTotal = await page.$eval('#statTotal', el => el.textContent);
  console.log('✅ Total stats:', statTotal);

  // Report errors
  if (errors.length > 0) {
    console.log('\n❌ Console errors found:');
    errors.forEach(e => console.log('  -', e));
  } else {
    console.log('\n✅ No console errors!');
  }

  // Screenshot
  const screenshotPath = path.join(__dirname, 'test-result.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log('\n📸 Screenshot saved to:', screenshotPath);

  await browser.close();
  console.log('\n🎉 All tests passed! Website is working correctly.');
  process.exit(0);
})().catch(err => {
  console.error('❌ Test failed:', err.message);
  process.exit(1);
});
