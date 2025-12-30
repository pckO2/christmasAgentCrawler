import fs from "fs";
import path from "path";
import { chromium } from "playwright";

// -----------------------------------------------------------------------------
// 🧩 UTILIDADES
// -----------------------------------------------------------------------------

async function wait(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

async function humanDelay(min = 50, max = 150) {
  const t = Math.floor(Math.random() * (max - min) + min);
  return wait(t);
}

// -----------------------------------------------------------------------------
// 🟧 1) CERRAR COOKIES MEDIAMARKT
// -----------------------------------------------------------------------------

async function closeCookies(page) {
  try {
    await page.waitForSelector('button[data-test="pwa-consent-layer-accept-all"]', {
      timeout: 4000,
    });
    await page.click('button[data-test="pwa-consent-layer-accept-all"]');
    console.log("🍪 Cookies cerradas");
    await wait(500);
  } catch (_) {
    console.log("➡️ No apareció banner de cookies");
  }
}

// -----------------------------------------------------------------------------
// 🟧 2) SCROLL INFINITO
// -----------------------------------------------------------------------------

async function autoScroll(page) {
  let previousHeight = 0;

  while (true) {
    const currentHeight = await page.evaluate(() => document.body.scrollHeight);
    if (currentHeight === previousHeight) break;
    previousHeight = currentHeight;

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await wait(1200);
  }

  console.log("📜 Scroll completo");
}

// -----------------------------------------------------------------------------
// 🟧 3) EXTRAER LISTA DE PRODUCTOS
// -----------------------------------------------------------------------------

async function extractListProducts(page) {
  return await page.evaluate(() => {
    const cards = document.querySelectorAll("article[data-test='mms-product-card']");
    const results = [];

    cards.forEach((card) => {
      const title = card.querySelector("[data-test='product-title']")?.innerText?.trim();

      const url =
        card.querySelector("a[data-test='mms-router-link-product-list-item-link']")?.href ||
        card.querySelector("a[data-test='mms-router-link-product-image-wrapper']")?.href;

      const img = card.querySelector("picture img")?.src || null;

      let price =
        card.querySelector("[data-test='mms-price'] span[aria-hidden='true']")?.innerText || null;

      if (price) {
        price = price.replace(/\s+/g, " ").trim();
        price = price.replace(",– ", ",00")
      }

      results.push({
        title,
        url,
        thumbnail: img,
        price,
      });
    });

    return results;
  });
}

// -----------------------------------------------------------------------------
// 🟧 4) EXTRAER DETALLES DENTRO DE CADA FICHA
// -----------------------------------------------------------------------------

async function extractProductDetails(page) {
  return await page.evaluate(() => {
    const specs = {};

    const getText = (el) => el?.innerText?.trim() || null;

    document.querySelectorAll("dl dt").forEach((dt) => {
      const key = dt.innerText.trim().toLowerCase();
      const dd = dt.nextElementSibling;
      const value = dd?.innerText.trim() || null;

      if (!value) return;

      if (key.includes("peso")) specs.peso = value;
      if (key.includes("tipo de lente")) specs.tipo_lente = value;
      if (key.includes("longitud")) specs.longitud = value;
      if (key.includes("tipo de dispositivo")) specs.tipo_dispositivo = value;
      if (key.includes("motor de enfoque")) specs.motor_enfoque = value;
      if (key.includes("contenido")) specs.contenido = value;
      if (key.includes("resolución")) specs.resolucion = value;
      if (key.includes("conexiones")) specs.conexiones = value;
      if (key.includes("tamaño pantalla")) specs.tamano_pantalla = value;
      if (key.includes("clasificación por edades")) specs.clasificacion_edades = value;
      if (key.includes("género")) specs.genero = value;
      if (key.includes("capacidad de café en grano")) specs.capacidad_cafe = value;
      if (key.includes("presión")) specs.presion = value;
      if (key.includes("capacidad del depósito")) specs.capacidad_deposito = value;
      if (key.includes("procesador")) specs.procesador = value;
      if (key.includes("tamaño de la memoria ram")) specs.capacidad_memoria = value;
      if (key.includes("capacidad del disco duro")) specs.capacidad_disco = value;
      if (key.includes("tarjeta gráfica")) specs.tarjeta_grafica = value;
      if (key.includes("capacidad memoria")) specs.capacidad_memoria = value;
      if (key.includes("sistema operativo")) specs.so = value;
      if (key.includes("calidad de imagen")) specs.calidad_imagen = value;
    });

    // ⭐ RATING
    let rating = null;
    const ratingEl = document.querySelector('[data-test="mms-customer-rating"]');
    if (ratingEl) {
      const aria = ratingEl.getAttribute("aria-label") || "";
      const match = aria.match(/([\d.,]+)\s+de\s+5/);
      rating = match ? parseFloat(match[1].replace(",", ".")) : null;
    }

    return {
      rating,
      ...specs,
    };
  });
}

// -----------------------------------------------------------------------------
// 🟧 5) SCRAPEAR UNA CATEGORÍA COMPLETA
// -----------------------------------------------------------------------------

export async function scrapeCategory(url) {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  console.log(`➡️ Cargando categoría: ${url}`);

  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 0 });

  await closeCookies(page);
  await autoScroll(page);

  console.log("🔍 Extrayendo productos de la lista…");
  let products = await extractListProducts(page);

  console.log(`📦 Productos encontrados: ${products.length}`);

  // ---------------------------------------------------------------------------
  // SCRAPEAR CADA FICHA INDIVIDUAL
  // ---------------------------------------------------------------------------

  for (let i = 0; i < products.length; i++) {
    const p = products[i];

    console.log(`🔎 (${i + 1}/${products.length}) Scrapeando: ${p.title}`);

    try {
      await page.goto(p.url, { waitUntil: "domcontentloaded", timeout: 0 });

      await wait(1200);

      const details = await extractProductDetails(page);

      Object.assign(products[i], details);

      await humanDelay();
    } catch (err) {
      console.log(`❌ Error obteniendo detalles de ${p.url}`, err);
    }
  }

  await browser.close();
  return products;
}

// -----------------------------------------------------------------------------
// 🟧 6) GUARDAR EN JSON
// -----------------------------------------------------------------------------

export function saveResults(products, filename = "products.json") {
  const output = path.join(process.cwd(), filename);
  fs.writeFileSync(output, JSON.stringify(products, null, 2));
  console.log(`💾 Guardado en ${output}`);
}
