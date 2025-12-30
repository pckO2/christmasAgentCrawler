// crawler.js
import { chromium } from "playwright";
import { defineConfig } from 'playwright/test';
import fs from "fs";

const CONCURRENCY = 5;
const OUTPUT_FILE = "./products.json";

export default defineConfig({
  use: {
    testIdAttribute: 'data-synth'
  }
});

// =============================
//  NAVEGACIÓN AL LISTADO “Todo en TV”
// =============================
async function navigateToTV(page) {
  console.log("📡 Navegando al menú...");

  await page.goto("https://www.elcorteingles.es/", { waitUntil: "domcontentloaded" });
  await closeCookies(page);

// await page.hover("#searchBoxBtn");
// await page.click("#searchBoxBtn");
// console.log("Se ha hecho click en el buscador")
// await page.waitForTimeout(500);
// console.log("Se ha esperado al selector")

// await page.keyboard.type('televisores', { delay: 50 });
// await page.waitForTimeout(800);
// await page.keyboard.press('Enter');
// await page.waitForTimeout(500);


// Abrir buscador
await page.click('#searchBoxBtn');
await page.waitForTimeout(500);
console.log("Click en searchbox")
// Esperar input visible
// await page.waitForSelector('#searchBox', { state: 'visible', timeout: 3000 });
// console.log("Termina el wait for selecto")

// Rellenar input y disparar evento input
//await page.fill('#searchBox', 'televisores');
await page.keyboard.type('televisores', { delay: 50 });
await page.waitForTimeout(500);
console.log("hace el fill")
await page.waitForTimeout(1500);

// Extra: disparar evento change (para que JS reconozca el valor)
await page.evaluate(() => {
  const input = document.querySelector('#searchBox');
  if (input) {
    input.value = 'televisores';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
});

console.log("pasa el evaluate")

// Esperar un momento para que los listeners JS se activen
await page.waitForTimeout(300);

// Click en el botón de búsqueda (evita errores del Enter)
//await page.click('#searchBtn');
await page.evaluate(() => {
  function find(selector, root = document) {
    const el = root.querySelector(selector);
    if (el) return el;
    const nodes = root.querySelectorAll('*');
    for (const node of nodes) {
      if (node.shadowRoot) {
        const inside = find(selector, node.shadowRoot);
        if (inside) return inside;
      }
    }
    return null;
  }

  const btn = find('#searchBtn');
  if (btn) btn.click();
});



  console.log("➡️ Abriendo /electronica/tv/ ...");
  await page.waitForNavigation({ waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
}

// =============================
//  EXTRAER LISTADO DE PRODUCTOS
// =============================
async function extractProductUrls(page, maxPages = 5) {
  const productSelector = "article[data-product-id] a[href]";
  let urls = [];

  for (let i = 1; i <= maxPages; i++) {
    const url = i === 1 ? page.url() : `${page.url().split("?")[0]}?page=${i}`;
    console.log(`📄 Página ${i}: ${url}`);

    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);

    // Activar carga dinámica con scroll
    for (let s = 0; s < 6; s++) {
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(300);
    }

    await page.waitForSelector(productSelector, { timeout: 8000 });
    const links = await page.$$eval(productSelector, els => els.map(e => e.href));

    console.log(`🔎 Productos detectados: ${links.length}`);

    if (links.length === 0) break;
    urls.push(...links);
  }

  return [...new Set(urls)];
}

// =============================
//  SCRAP DE CADA PRODUCTO
// =============================
async function extractProductData(url) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto(url, { waitUntil: "networkidle" });

    const title = await page.$eval("h1", el => el.innerText).catch(() => "");
    const price = await page.$eval(".price_current", el => el.innerText).catch(() => "");

    await browser.close();
    return { url, title, price };
  } catch (e) {
    await browser.close();
    return { url, error: true };
  }
}

// =============================
//  CONCURRENCY RUNNER
// =============================
async function parallelFetch(urls) {
  let results = [];
  const chunks = [];

  for (let i = 0; i < urls.length; i += CONCURRENCY) {
    chunks.push(urls.slice(i, i + CONCURRENCY));
  }

  for (const chunk of chunks) {
    const batch = await Promise.all(chunk.map(url => extractProductData(url)));
    results.push(...batch);
  }

  return results;
}

// =============================
//  FUNCIÓN PRINCIPAL
// =============================
export async function runCrawler() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  await navigateToTV(page);

  const urls = await extractProductUrls(page, 5);
  console.log(`📦 Total URLs encontradas: ${urls.length}`);

  await browser.close();

  const products = await parallelFetch(urls);
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(products, null, 2));

  console.log("💾 Productos guardados en:", OUTPUT_FILE);
  return products;
}

// closeCookies mejorado: busca en page + frames, por selectores y por texto,
// intenta click normal, por boundingBox y por evaluate (force click).
async function closeCookies(page) {
  const cookieSelectors = [
    '#onetrust-accept-btn-handler',
    'button#onetrust-accept-btn-handler',
    'button.ot-sdk-btn.ot-sdk-btn-primary.ot-consent-banner-accept-btn-handler',
    'button.ot-sdk-btn-primary',
    '[id^="onetrust"] button[aria-label="Aceptar"]',
    'button[aria-label="Aceptar todas"]',
    'button[aria-label^="Aceptar"]',
    'button[title="Aceptar"]',
    'button[title^="Aceptar"]',
    '.onetrust-close-btn-handler',
    '.onetrust-close',
    '.cookie-consent-accept',
    '.cookie-banner button'
  ];

  const texts = [
    'Aceptar todas',
    'Aceptar',
    'Aceptar y continuar',
    'Aceptar cookies',
    'Permitir cookies',
    'OK',
    'Estoy de acuerdo',
    'Aceptar todas las cookies'
  ];

  // Helper: intentar click en un elemento (handle) de varias formas
  async function tryClickHandle(handle) {
    if (!handle) return false;
    try {
      // intentar click directo
      await handle.scrollIntoViewIfNeeded();
      await handle.click({ timeout: 1500 }).catch(() => {});
      await page.waitForTimeout(300);
      return true;
    } catch (e) {
      // fallback: bounding box click
      try {
        const box = await handle.boundingBox();
        if (box) {
          await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
          await page.mouse.down();
          await page.mouse.up();
          await page.waitForTimeout(300);
          return true;
        }
      } catch (_) {}
      // fallback: ejecutar click via evaluate sobre el nodo
      try {
        await page.evaluate(el => el.click(), handle);
        await page.waitForTimeout(300);
        return true;
      } catch (_) {}
    }
    return false;
  }

  // 1) Buscar por selectores en main document
  for (const sel of cookieSelectors) {
    try {
      const h = await page.$(sel);
      if (h) {
        const ok = await tryClickHandle(h);
        if (ok) { console.log('🍪 Cookies cerradas por selector:', sel); return true; }
      }
    } catch (e) {}
  }

  // 2) Buscar botones por texto en main document
  try {
    const btns = await page.$$('button');
    for (const b of btns) {
      const txt = (await (await b.getProperty('innerText')).jsonValue()) || '';
      const t = txt.trim();
      if (!t) continue;
      for (const match of texts) {
        if (t.toLowerCase().includes(match.toLowerCase())) {
          const ok = await tryClickHandle(b);
          if (ok) { console.log('🍪 Cookies cerradas por texto:', t); return true; }
        }
      }
    }
  } catch (e) {}

  // 3) Intentar en todos los frames (iframe onetrust u otros)
  for (const frame of page.frames()) {
    try {
      for (const sel of cookieSelectors) {
        const h = await frame.$(sel);
        if (h) {
          const ok = await tryClickHandle(h);
          if (ok) { console.log('🍪 Cookies cerradas en frame por selector:', sel); return true; }
        }
      }

      const frameBtns = await frame.$$('button');
      for (const b of frameBtns) {
        const txt = (await (await b.getProperty('innerText')).jsonValue()) || '';
        const t = txt.trim();
        for (const match of texts) {
          if (t.toLowerCase().includes(match.toLowerCase())) {
            // click en el frame (usando evaluate del frame)
            try {
              await frame.evaluate(el => el.click(), b);
              await page.waitForTimeout(300);
              console.log('🍪 Cookies cerradas en frame por texto:', t);
              return true;
            } catch (_) {}
          }
        }
      }
    } catch (e) {}
  }

  // 4) Fallback agresivo: eliminar nodos conocidos y overlays por DOM
  try {
    await page.evaluate(() => {
      const ids = ['onetrust-banner-sdk', 'onetrust-consent-sdk', 'ot-sdk-cookie-policy'];
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });

      // eliminar elementos por clase común
      const classes = ['onetrust-banner', 'ot-sdk-row', 'cookie-consent', 'cookie-banner', 'c-cookie-banner'];
      classes.forEach(c => {
        document.querySelectorAll('.' + c).forEach(n => n.remove());
      });

      // quitar overlays y permitir clicks
      document.querySelectorAll('[role="dialog"], .overlay, .backdrop').forEach(n => n.remove());
      document.body.style.overflow = 'auto';
    });
    await page.waitForTimeout(300);
    console.log('🍪 Cookies eliminadas por fallback (DOM removal).');
    return true;
  } catch (e) {
    console.log('⚠️ closeCookies: fallback DOM removal falló', e.message);
  }

  console.log('ℹ️ closeCookies: no se detectó banner de cookies');
  return false;
}