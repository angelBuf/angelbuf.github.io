// Open a page in headless Chrome at an exact viewport (CDP device metrics) and keep it alive while the Figma capture uploads.
// Figma capture: add Figma's capture.js script tag to index.html first, remove it after.
// usage: node tools/figma-capture.mjs <port> <width> '<url with #figmacapture=... hash>'
import { spawn } from 'child_process'
import { tmpdir } from 'os'
const [port, width, url] = process.argv.slice(2)
const mobile = Number(width) < 800
const chrome = spawn('google-chrome', ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${tmpdir()}/figcap-${port}`, `--window-size=${mobile ? 500 : width},900`, 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let targets
for (let i = 0; i < 40 && !targets; i++) {
  await sleep(250)
  targets = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).catch(() => null)
}
const page = targets.find((t) => t.type === 'page')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r))
let id = 0
const send = (method, params = {}) => ws.send(JSON.stringify({ id: ++id, method, params }))
send('Emulation.setDeviceMetricsOverride', { width: Number(width), height: mobile ? 844 : 900, deviceScaleFactor: mobile ? 2 : 1, mobile })
if (mobile) send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' })
await sleep(300)
send('Page.navigate', { url })
await sleep(35000)
ws.close()
chrome.kill()
console.log('done', width, url.split('#')[0])
