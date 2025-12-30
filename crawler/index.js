// index.js
//import { runCategoryScraper } from "./crawler.js";

// (async () => {
//   console.log("🚀 Ejecutando scraper MediaMarkt (objetivos)...");
//   const products = await runCategoryScraper(); // { maxPages: 4 } ajusta maxPages si quieres más
//   console.log("✅ Hecho. Productos:", products.length);
// })();

import { scrapeCategory, saveResults } from "./crawler.js";

const urlObjetivos = "https://www.mediamarkt.es/es/category/objetivos-c%C3%A1mara-322.html";
const urlMonitores = "https://www.mediamarkt.es/es/category/monitores-179.html";
const ulrJuegosSwitch2 = "https://www.mediamarkt.es/es/category/juegos-nintendo-switch-2-8550.html";
const urlCafeterasTeteras = "https://www.mediamarkt.es/es/category/cafeteras-y-teteras-567.html";
const urlRobotsDeCocina = "https://www.mediamarkt.es/es/category/robots-de-cocina-624.html";
const urlPortatiles = "https://www.mediamarkt.es/es/category/port%C3%A1tiles-153.html";
const urlSmartphones = "https://www.mediamarkt.es/es/category/smartphones-263.html";
const urlTelevisiones = "https://www.mediamarkt.es/es/category/televisores-399.html";
const urlAltavocesInteligentes = "https://www.mediamarkt.es/es/category/altavoces-inteligentes-1153.html";

async function run() {
  let data = await scrapeCategory(urlObjetivos);
  saveResults(data, "./data/objetivos.json");

  data = await scrapeCategory(urlMonitores);
  saveResults(data, "./data/monitores.json");

  data = await scrapeCategory(ulrJuegosSwitch2);
  saveResults(data, "./data/juegosSwitch.json");

  data = await scrapeCategory(urlCafeterasTeteras);
  saveResults(data, "./data/cafeterasTeteras.json");

  data = await scrapeCategory(urlRobotsDeCocina);
  saveResults(data, "./data/robotsCocina.json");

  data = await scrapeCategory(urlPortatiles);
  saveResults(data, "./data/portatiles.json");

  data = await scrapeCategory(urlSmartphones);
  saveResults(data, "./data/smartphones.json");

  data = await scrapeCategory(urlTelevisiones);
  saveResults(data, "./data/televisiones.json");

  data = await scrapeCategory(urlAltavocesInteligentes);
  saveResults(data, "./data/altavocesInteligentes.json");
}

run();
