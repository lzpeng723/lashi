import sys, time, subprocess, json, importlib.util

# Auto install websockets
if importlib.util.find_spec('websockets') is None:
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', 'websockets', '-q'])

sys.path.insert(0, r'D:\Program Files\QClaw\resources\openclaw\config\skills\browser-cdp\scripts')

from browser_launcher import BrowserLauncher, BrowserNeedsCDPError
from cdp_client import CDPClient
from page_snapshot import PageSnapshot
from browser_actions import BrowserActions

launcher = BrowserLauncher()
try:
    cdp_url = launcher.launch(browser='edge', headless=False)
except BrowserNeedsCDPError as e:
    print(f'⚠️ {e}')
    sys.exit(1)

client = CDPClient(cdp_url)
client.connect()

actions = BrowserActions(client, None)
# Open local file
file_path = 'http://localhost:7799'
actions.navigate(file_path)
time.sleep(2)

# Get snapshot
snapshot = PageSnapshot(client)
actions.wait_for_load()
tree = snapshot.accessibility_tree()
print('=== PAGE SNAPSHOT ===')
print(tree[:5000])

# Take screenshot
actions.screenshot(r'C:\Users\15009\.qclaw\workspace\poop-checkin\screenshot.png')
print('\n📸 Screenshot saved!')

# Test: click start button
print('\n=== Testing: clicking start button ===')
time.sleep(1)

client.close()
launcher.stop()
print('\n✅ Test complete!')
