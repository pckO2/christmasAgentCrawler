import { initStorage, saveProduct } from "../storage.js";
import { getCategoryProductUrls, fetchProductPage } from "../crawler.js";
import { extractProductData } from "../extractor.js";

const CATEGORY = "https://www.elcorteingles.es/electronica/television/";

async function run() {
  initStorage();

  console.log("📡 Descubriendo productos...");
  const urls = await getCategoryProductUrls(CATEGORY, 8);
  console.log(`Encontradas ${urls.length} URLs`);

  for (const url of urls) {
    console.log("🔍 Procesando:", url);
    const html = await fetchProductPage(url);   // 👈 CAMBIADO
    const product = extractProductData(html, url);
    saveProduct(product);
    console.log("✔ Guardado:", product.sku || "(sin SKU)");
  }

  console.log("🏁 Finalizado. Datos en: products.json");
}

run();