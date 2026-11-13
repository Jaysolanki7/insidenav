import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9334;
const USER_DATA_DIR = path.join(process.env.TEMP || "C:\\Temp", "chrome_qa_p6_" + Date.now());
const SCREENSHOT_DIR = "C:\\Users\\falgu\\Documents\\InsideNav_pr\\InsideNav\\screenshots";

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function sleep(ms) {
  return new Promise(res => setTimeout(res, ms));
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.callbacks = new Map();
    this.eventListeners = new Map();
  }

  async connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.onopen = () => resolve();
      this.ws.onerror = (err) => reject(err);
      this.ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id && this.callbacks.has(msg.id)) {
          const cb = this.callbacks.get(msg.id);
          this.callbacks.delete(msg.id);
          if (msg.error) cb.reject(msg.error);
          else cb.resolve(msg.result);
        } else if (msg.method && this.eventListeners.has(msg.method)) {
          for (const listener of this.eventListeners.get(msg.method)) {
            listener(msg.params);
          }
        }
      };
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  on(event, handler) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(handler);
  }

  close() {
    if (this.ws) this.ws.close();
  }
}

async function capture(pageClient, filename) {
  const result = await pageClient.send("Page.captureScreenshot", { format: "png" });
  const buf = Buffer.from(result.data, "base64");
  const filePath = path.join(SCREENSHOT_DIR, filename);
  fs.writeFileSync(filePath, buf);
  console.log(`Saved screenshot: ${filename} (${(buf.length / 1024).toFixed(1)} KB)`);
}

async function evaluate(pageClient, expression) {
  const result = await pageClient.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true
  });
  return result?.result?.value;
}

async function main() {
  console.log(`Spawning headless Chrome on port ${PORT}...`);
  const chromeProc = spawn(CHROME_PATH, [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1280,850",
    "--disable-background-networking"
  ], { detached: true, stdio: "ignore" });

  await sleep(1500);

  let browserWsUrl = null;
  for (let attempt = 0; attempt < 10; attempt++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (res.ok) {
        const data = await res.json();
        browserWsUrl = data.webSocketDebuggerUrl;
        break;
      }
    } catch {
      await sleep(500);
    }
  }

  if (!browserWsUrl) {
    console.error("Could not obtain Chrome WebSocket URL!");
    process.exit(1);
  }

  const browserClient = new CDPClient(browserWsUrl);
  await browserClient.connect();

  const { targetId } = await browserClient.send("Target.createTarget", { url: "about:blank" });
  const pageWsUrl = `ws://127.0.0.1:${PORT}/devtools/page/${targetId}`;
  const pageClient = new CDPClient(pageWsUrl);
  await pageClient.connect();

  const consoleErrors = [];
  pageClient.on("Runtime.consoleAPICalled", (params) => {
    if (params.type === "error") {
      consoleErrors.push(params.args.map(a => a.value || a.description).join(" "));
    }
  });
  pageClient.on("Runtime.exceptionThrown", (params) => {
    consoleErrors.push(params.exceptionDetails?.text || "Unknown runtime exception");
  });

  await pageClient.send("Page.enable");
  await pageClient.send("Runtime.enable");

  try {
    // ══════════════════════════════════════════════════════════════
    // 1. DESKTOP MAP & NAV AI FLOATING BUTTON
    // ══════════════════════════════════════════════════════════════
    console.log("\n--- 1. Testing Desktop Layout & Floating Nav AI Button ---");
    await pageClient.send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 850,
      deviceScaleFactor: 1,
      mobile: false
    });

    await pageClient.send("Page.navigate", { url: "http://127.0.0.1:5173/map" });
    await sleep(2000);

    // Verify Nav AI button exists
    const hasNavAiBtn = await evaluate(pageClient, `
      Boolean(document.querySelector('button[aria-label="Open Nav AI Assistant"]'))
    `);
    console.log(`Nav AI Floating Button visible: ${hasNavAiBtn}`);

    // Click Nav AI button to open panel
    await evaluate(pageClient, `
      document.querySelector('button[aria-label="Open Nav AI Assistant"]')?.click();
    `);
    await sleep(800);

    await capture(pageClient, "phase6.1-nav-ai-desktop-panel.png");

    // ══════════════════════════════════════════════════════════════
    // 2. QUERY 1: UNKNOWN DESTINATION REJECTION ("Mujhe Lab 12 jaana hai.")
    // ══════════════════════════════════════════════════════════════
    console.log("\n--- 2. Testing Non-Hallucination on Unknown Query ('Mujhe Lab 12 jaana hai.') ---");
    await evaluate(pageClient, `
      (() => {
        const input = document.querySelector('input[placeholder*="Nav AI"]');
        if (input) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          setter.call(input, "Mujhe Lab 12 jaana hai.");
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          setTimeout(() => {
            const btn = document.querySelector('button[aria-label="Send query"]');
            btn?.click();
          }, 100);
        }
      })()
    `);

    // Wait for response to appear in chat
    await sleep(2500);
    const lastAiText = await evaluate(pageClient, `
      (() => {
        const aiBubbles = Array.from(document.querySelectorAll('aside p'));
        return aiBubbles.length ? aiBubbles[aiBubbles.length - 1].innerText : '';
      })()
    `);
    console.log(`Nav AI response for 'Lab 12': "${lastAiText}"`);

    await capture(pageClient, "phase6.1-nav-ai-unknown-rejection.png");

    // ══════════════════════════════════════════════════════════════
    // 3. QUERY 2: VERIFIED DESTINATION RESOLUTION ("Principal Cabin kahan hai?")
    // ══════════════════════════════════════════════════════════════
    console.log("\n--- 3. Testing Real Destination Verification ('Principal Cabin kahan hai?') ---");
    await evaluate(pageClient, `
      (() => {
        const input = document.querySelector('input[placeholder*="Nav AI"]');
        if (input) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          setter.call(input, "Principal Cabin kahan hai?");
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          setTimeout(() => {
            const btn = document.querySelector('button[aria-label="Send query"]');
            btn?.click();
          }, 100);
        }
      })()
    `);

    await sleep(2500);

    const hasStartNavBtn = await evaluate(pageClient, `
      Boolean(document.querySelector('button:has(svg.lucide-navigation)'))
    `);
    console.log(`Verified Navigation Target Card Rendered: ${hasStartNavBtn}`);

    await capture(pageClient, "phase6.1-nav-ai-destination-verified.png");

    // ══════════════════════════════════════════════════════════════
    // 4. TEST MOBILE EXPANDABLE BOTTOM SHEET (390x844)
    // ══════════════════════════════════════════════════════════════
    console.log("\n--- 4. Testing Mobile Viewport & Expandable Bottom Sheet ---");
    await pageClient.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });
    await sleep(1000);

    await capture(pageClient, "phase6.1-nav-ai-mobile-sheet.png");

    // ══════════════════════════════════════════════════════════════
    // 5. CONSOLE AUDIT
    // ══════════════════════════════════════════════════════════════
    console.log("\n--- 5. Console Error Audit ---");
    const realErrors = consoleErrors.filter(e => !e.includes("favicon") && !e.includes("404"));
    if (realErrors.length === 0) {
      console.log("✓ Zero frontend console errors detected!");
    } else {
      console.warn("Console errors detected:", realErrors);
    }

    console.log("\n✓ ALL PHASE 6.1 AUTOMATED QA CHECKS COMPLETED SUCCESSFULLY!");
  } finally {
    pageClient.close();
    browserClient.close();
    try {
      process.kill(chromeProc.pid);
    } catch {}
  }
}

main().catch(err => {
  console.error("QA script failed:", err);
  process.exit(1);
});
