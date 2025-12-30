// crawler.js — MediaMarkt Stealth + Cookie Killer (FINAL)
import { chromium } from "playwright";
import fs from "fs/promises";
import path from "path";

const OUTPUT = path.resolve("./products.json");
const CATEGORY_URL = "https://www.mediamarkt.es/es/category/objetivos-c%C3%A1mara-322.html";
const TIMEOUT = 60000;
const SCROLL_STEPS = 8;

// pequeña utilidad
const delay = (ms) => new Promise((res) => setTimeout(res, ms));

/* --------------------------------------------------------
   STEALTH BROWSER (Anti-detección)
-------------------------------------------------------- */
async function createStealthBrowser() {
  const browser = await chromium.launch({
    headless: false, // headless = más bloqueos
    args: ["--disable-blink-features=AutomationControlled"]
  });

  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
    viewport: { width: 1480, height: 900 },
    locale: "es-ES"
  });

  const page = await context.newPage();

  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => false });
    window.chrome = { runtime: {} };
    Object.defineProperty(navigator, "languages", {
      get: () => ["es-ES", "es"]
    });
    Object.defineProperty(navigator, "plugins", {
      get: () => [1, 2, 3]
    });
  });

  return { browser, page };
}

/* --------------------------------------------------------
   COOKIE + OVERLAY KILLER (100% REAL)
-------------------------------------------------------- */
async function closeCookiesAndRemoveOverlays(page) {
  console.log("🍪 Buscando banner de cookies...");

  const btnSelectors = [
    'button[aria-label*="Aceptar"]',
    'button[aria-label="Aceptar"]',
    '#onetrust-accept-btn-handler',
    "#pwa-consent-layer-accept",
    'button[data-test="pwa-cookie-accept"]',
    'button.MuiButton-containedPrimary',
    'button:has-text("Aceptar")',
    'button:has-text("ACEPTAR")',
    'button:has-text("Acepto")'
  ];

  for (const sel of btnSelectors) {
    try {
      const btn = await page.$(sel);
      if (btn) {
        console.log("🍪 → Click en:", sel);
        await btn.click();
        await page.waitForTimeout(700);
        break;
      }
    } catch (_) {}
  }

  console.log("🧹 Eliminando overlays...");

  await page.evaluate(() => {
    const overlaySelectors = [
      ".mm-consent-layer-backdrop",
      ".mm-backdrop",
      ".mm-cookie-backdrop",
      "mm-consent-layer",
      "mm-cookie-banner",
      '[id*="consent"]',
      '[class*="consent"]',
      "div[role='dialog']",
      "mm-cookie-overlay"
    ];

    overlaySelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => el.remove());
    });

    // desbloquear scroll
    document.body.style.overflow = "auto";
    document.documentElement.style.overflow = "auto";
  });

  // comprobar si sigue algo extraño
  const html = await page.content();
  if (html.includes("consent") || html.includes("backdrop")) {
    console.log("⚠️ Overlay sigue → HARD REMOVE");

    await page.evaluate(() => {
      const all = [...document.querySelectorAll("*")];
      all.forEach((el) => {
        const cls = el.className?.toString() || "";
        if (cls.includes("consent") || cls.includes("backdrop")) {
          el.remove();
        }
      });

      document.body.style.overflow = "auto";
      document.documentElement.style.overflow = "auto";
    });
  }

  console.log("✅ Cookies + overlay eliminados");
}

/* --------------------------------------------------------
   EXTRACCIÓN DE PRODUCTOS
-------------------------------------------------------- */
// async function extractProducts(page) {
//   console.log("🔎 Extrayendo productos...");

//   const products = await page.evaluate(() => {
//     const items = [];

//     const candidates = document.querySelectorAll(
//       '[data-test="product-price"], .product-price'
//     );

//     candidates.forEach((priceNode) => {
//       const card =
//         priceNode.closest("article, li, div.mm-typography--body") ||
//         priceNode.parentElement;

//       const titleNode =
//         card.querySelector('[data-test="product-title"]') ||
//         card.querySelector(".product-title") ||
//         card.querySelector("h3 a, h2 a");

//       const urlNode = card.querySelector("a[href]");
//       const imgNode = card.querySelector("img");

//       items.push({
//         title: titleNode?.innerText?.trim() || null,
//         price: priceNode?.innerText?.trim() || null,
//         url: urlNode ? urlNode.href : null,
//         thumbnail: imgNode?.src || imgNode?.dataset?.src || null,
//       });
//     });

//     dedupe
//     const seen = new Set();
//     return items.filter((p) => {
//       const key = p.url || p.title;
//       if (seen.has(key)) return false;
//       seen.add(key);
//       return true;
//     });
//   });

//   console.log(`📦 Productos detectados: ${products.length}`);
//   return products;
// }

async function extractProducts(page) {
  console.log("🔎 Extrayendo productos (nuevo método MediaMarkt)...");

  const products = await page.evaluate(() => {
    const cards = document.querySelectorAll('article[data-test="mms-product-card"]');
    const items = [];

    cards.forEach(card => {
      // URL
      const urlEl =
        card.querySelector('a[data-test="mms-router-link-product-list-item-link"]') ||
        card.querySelector('a[data-test="mms-router-link-product-image-wrapper"]');

      const url = urlEl ? urlEl.href : null;

      // Título
      const titleEl = card.querySelector('p[data-test="product-title"]');
      const title = titleEl?.innerText?.trim() || null;

      // Imagen
      const imgEl = card.querySelector('picture img');
      const thumbnail = imgEl?.src || imgEl?.dataset?.src || null;

      // Precio
      const priceContainer =
        card.querySelector('[data-test="cofr-price product-price"]') ||
        card.querySelector('[data-test="mms-price"]');

      let price = null;

      if (priceContainer) {
        const priceText =
          priceContainer.querySelector("span[aria-hidden='true']") ||
          priceContainer.querySelector("span:not([data-test])");

        price = priceText?.innerText?.trim() || null;
      }

      if (title || url || thumbnail || price) {
        items.push({ title, url, thumbnail, price });
      }
    });

    return items;
  });

  console.log(`📦 Productos detectados: ${products.length}`);
  return products;
}


/* --------------------------------------------------------
   MAIN: abrir categoría y scrapear
-------------------------------------------------------- */
export async function runCategoryScraper() {
  const { browser, page } = await createStealthBrowser();
  let products = [];

  try {
    console.log("➡️ Abriendo categoría...");
    await page.goto(CATEGORY_URL, {
      timeout: TIMEOUT,
      waitUntil: "domcontentloaded"
    });

    await page.waitForTimeout(2000);
    // cerrar cookies + overlays
    await closeCookiesAndRemoveOverlays(page);

    // recarga limpia
    await page.waitForTimeout(800);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);

    // forzar scroll para que carguen productos
    for (let i = 0; i < SCROLL_STEPS; i++) {
      await page.mouse.wheel(0, 900);
      await delay(300);
    }

    // extraer
    products = await extractProducts(page);
  } catch (e) {
    console.error("❌ Error:", e.message);
  }

  await browser.close();

  // guardar
  await fs.writeFile(OUTPUT, JSON.stringify(products, null, 2));
  console.log(`💾 Guardado ${products.length} productos en`, OUTPUT);

  return products;
}
