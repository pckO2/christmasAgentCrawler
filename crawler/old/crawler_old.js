// import axios from "axios";
// import * as cheerio from "cheerio";
import { chromium } from "playwright";
import { REQUEST_DELAY_RANGE } from "./config.js";

function delay(ms) {
  return new Promise(res => setTimeout(res, ms));
}

async function randomDelay() {
  const [min, max] = REQUEST_DELAY_RANGE;
  const ms = Math.floor(Math.random() * (max - min) + min);
  await delay(ms);
}

async function humanize(page) {
  // Eventos de usuario que ECI espera
  await page.mouse.move(100 + Math.random() * 300, 200 + Math.random() * 300);
  await page.mouse.move(300 + Math.random() * 300, 350 + Math.random() * 100);

  await page.evaluate(() => {
    window.dispatchEvent(new Event("mousemove"));
    window.dispatchEvent(new Event("mousedown"));
    window.dispatchEvent(new Event("mouseup"));
    window.dispatchEvent(new Event("touchstart"));
    window.dispatchEvent(new Event("scroll"));
  });

  await page.waitForTimeout(800);

  // Scroll lento
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(500 + Math.random() * 500);
  }
}

// export async function getCategoryProductUrls(categoryUrl, maxPages = 4) {
//   const browser = await chromium.launch({ headless: false });
//   const page = await browser.newPage();

//   await page.setExtraHTTPHeaders({
//     "User-Agent":
//       "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123 Safari/537.36"
//   });

//   const urls = [];

//   for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
//     const url = `${categoryUrl}?page=${pageNum}`;
//     console.log("📄 Cargando página:", url);

//     await randomDelay();
//     await page.goto(url, { waitUntil: "domcontentloaded" });

//     // 🔥 Simular actividad humana (crítico)
//     await humanize(page);

//     // DEBUG: HTML parcial
//     const container = await page.$eval(
//       "main, #main, div[data-zone], section",
//       el => el.innerHTML
//     ).catch(() => null);

//     console.log("🔍 HTML GRID:\n", (container || "no grid").slice(0, 2000));

//     // Ahora React carga los productos → esperar a que aparezcan
//     await page.waitForSelector("article.product-item a[href]", {
//       timeout: 8000
//     }).catch(() => {});

//     const links = await page.$$eval(
//       "article.product-item a[href]",
//       els => els.map(e => e.href)
//     );

//     console.log(`🔎 Productos detectados: ${links.length}`);

//     if (links.length === 0) {
//       console.log("⚠️ Ningún producto detectado → reiniciar interacción humana…");
//       await humanize(page);
//     }

//     urls.push(...links);
//   }

//   await browser.close();
//   return [...new Set(urls)];
// }

export async function fetchProductPage(url) {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  await page.setExtraHTTPHeaders({
    "User-Agent":
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123 Safari/537.36"
  });

  await randomDelay();
  await page.goto(url, { waitUntil: "domcontentloaded" });

  await humanize(page);
  await page.waitForTimeout(1200);

  const html = await page.content();
  await browser.close();
  return html;
}


export async function getCategoryProductUrls(maxPages = 3) {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  await page.goto("https://www.elcorteingles.es", {
    waitUntil: "domcontentloaded"
  });

   await closeCookies(page);

  // 1) Abrir menú como un humano
  await page.waitForSelector("#burger-handler");
  await page.click("#burger-handler");
  await page.waitForTimeout(800);

  // 2) Click “Electrónica”
  await page.click('a.linkMegadrop[href="/electronica/"]');
  await page.waitForTimeout(800);

  // 3) Open "TV" submenu by clicking the arrow
  await page.click('a.linkMegadrop[href="/electronica/tv/"] ~ .megadrop_item__arrow');
  await page.waitForTimeout(800);

  // 4) Now click the real “Todo en TV” link
  await page.click('a.linkMegadrop[href="/electronica/tv/"]');
  await page.waitForTimeout(1200);

  const urls = [];

  for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
    const url =
      pageNum === 1
        ? page.url()
        : page.url().replace(/page=\d+/, `page=${pageNum}`);

    console.log("📄 Cargando listado:", url);
    await page.goto(url, { waitUntil: "networkidle" });

    // Scrollear para que cargue grid
    for (let i = 0; i < 10; i++) {
      await page.mouse.wheel(0, 500);
      await page.waitForTimeout(400);
    }

    // Esperar artículos reales
    const productSelector = "a.product-card__link, article a[href*='/electronica/']";

    await page.waitForSelector(productSelector, { timeout: 8000 }).catch(() => {});

    const links = await page.$$eval(productSelector, els => els.map(e => e.href));
    console.log("🔎 Productos:", links.length);

    if (links.length === 0) {
      console.log("⚠️ No hay productos, abortando");
      break;
    }

    urls.push(...links);
  }

  await browser.close();

  return [...new Set(urls)];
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
