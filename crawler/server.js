// // server.js
import express from "express";
import fs from "fs";
import path from "path";

const app = express();
const PORT = process.env.PORT || 3000;

// Ruta del JSON generado por el crawler
const DATA_PATH_OBJETIVOS = path.join(process.cwd(), "./data/objetivos.json");
const DATA_PATH_MONITORES = path.join(process.cwd(), "./data/monitores.json");
const DATA_PATH_SWITCH = path.join(process.cwd(), "./data/juegosSwitch.json");
const DATA_PATH_CAFE_TE = path.join(process.cwd(), "./data/cafeterasTeteras.json");
const DATA_PATH_ROBOTS = path.join(process.cwd(), "./data/robotsCocina.json");
const DATA_PATH_PORTATILES = path.join(process.cwd(), "./data/portatiles.json");
const DATA_PATH_SMARTPHONES = path.join(process.cwd(), "./data/smartphones.json");
const DATA_PATH_TELEVISIONES = path.join(process.cwd(), "./data/televisiones.json");
const DATA_PATH_ALTAVOCES = path.join(process.cwd(), "./data/altavocesInteligentes.json");

const KEY_OBJETIVOS = "objetivos";
const KEY_MONITORES = "monitores";
const KEY_SWITCH = "switch";
const KEY_CAFETERAS = "cafete";
const KEY_ROBOTS = "robots";
const KEY_PORTATILES = "portatiles";
const KEY_SMARTPHONES = "smartphones";
const KEY_TELEVISIONES = "televisiones"
const KEY_ALTAVOCES = "altavoces";

// 🔄 Leer JSON
function loadProductsKey(key) {

  let filePath = "./productos.json";
  if(key == KEY_OBJETIVOS)
  {
    filePath = DATA_PATH_OBJETIVOS;
  }
  else if (key == KEY_MONITORES)
  {
    filePath = DATA_PATH_MONITORES;
  }
  else if (key == KEY_SWITCH)
  {
    filePath = DATA_PATH_SWITCH;
  }
  else if (key == KEY_CAFETERAS)
  {
    filePath = DATA_PATH_CAFE_TE;
  }
  else if (key == KEY_ROBOTS)
  {
    filePath = DATA_PATH_ROBOTS;
  }
  else if (key == KEY_PORTATILES)
  {
    filePath = DATA_PATH_PORTATILES;
  }
  else if (key == KEY_SMARTPHONES)
  {
    filePath = DATA_PATH_SMARTPHONES;
  }
  else if (key == KEY_TELEVISIONES)
  {
    filePath = DATA_PATH_TELEVISIONES;
  }
  else if (key == "altavoces")
  {
    filePath = DATA_PATH_ALTAVOCES;
  }

  return loadProducts(filePath);
}


function loadProducts(filePath) {
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw);
  } catch (e) {
    console.error("❌ Error leyendo JSON:", e);
    return [];
  }
}

function filterProductsKey(key,q)
{
  const products = loadProductsKey(key);

  const filtered = products.filter((p) =>
    p.title?.toLowerCase().includes(q)
  );

  return filtered;
}

// ⭐ ENDPOINT PRINCIPAL
app.get("/products/objetivos", (req, res) => {
  const products = loadProductsKey(KEY_OBJETIVOS);
  res.json(products);
});

// Buscar por texto: /products/search?q=lente
app.get("/products/objetivos/search", (req, res) => {
  const q = (req.query.q || "").toLowerCase();
  // const products = loadProducts();

  // const filtered = products.filter((p) =>
  //   p.title?.toLowerCase().includes(q)
  // );

  const filtered = filterProductsKey(KEY_OBJETIVOS, q);

  res.json(filtered);
});

app.get("/products/monitores", (req, res) => {
  const products = loadProductsKey(KEY_MONITORES);
  res.json(products);
});

// Buscar por texto: /products/search?q=lente
app.get("/products/monitores/search", (req, res) => {
  const q = (req.query.q || "").toLowerCase();
  const filtered = filterProductsKey(KEY_MONITORES, q);
  res.json(filtered);
});

app.get("/products/switch", (req, res) => {
  const products = loadProductsKey(KEY_SWITCH);
  res.json(products);
});

// Buscar por texto: /products/search?q=lente
app.get("/products/monitores/search", (req, res) => {
  const q = (req.query.q || "").toLowerCase();
  const filtered = filterProductsKey(KEY_SWITCH, q);
  res.json(filtered);
});

app.get("/products/cafete", (req, res) => {
  const products = loadProductsKey(KEY_CAFETERAS);
  res.json(products);
});

// Buscar por texto: /products/search?q=lente
app.get("/products/cafete/search", (req, res) => {
  const q = (req.query.q || "").toLowerCase();
  const filtered = filterProductsKey(KEY_CAFETERAS, q);
  res.json(filtered);
});

app.get("/products/robots", (req, res) => {
  const products = loadProductsKey(KEY_ROBOTS);
  res.json(products);
});

// Buscar por texto: /products/search?q=lente
app.get("/products/robots/search", (req, res) => {
  const q = (req.query.q || "").toLowerCase();
  const filtered = filterProductsKey(KEY_ROBOTS, q);
  res.json(filtered);
});

app.get("/products/portatiles", (req, res) => {
  const products = loadProductsKey(KEY_PORTATILES);
  res.json(products);
});

// Buscar por texto: /products/search?q=lente
app.get("/products/portatiles/search", (req, res) => {
  const q = (req.query.q || "").toLowerCase();
  const filtered = filterProductsKey(KEY_PORTATILES, q);
  res.json(filtered);
});

app.get("/products/smartphones", (req, res) => {
  const products = loadProductsKey(KEY_SMARTPHONES);
  res.json(products);
});

// Buscar por texto: /products/search?q=lente
app.get("/products/smartphones/search", (req, res) => {
  const q = (req.query.q || "").toLowerCase();
  const filtered = filterProductsKey(KEY_SMARTPHONES, q);
  res.json(filtered);
});

app.get("/products/televisiones", (req, res) => {
  const products = loadProductsKey(KEY_TELEVISIONES);
  res.json(products);
});

// Buscar por texto: /products/search?q=lente
app.get("/products/televisiones/search", (req, res) => {
  const q = (req.query.q || "").toLowerCase();
  const filtered = filterProductsKey(KEY_TELEVISIONES, q);
  res.json(filtered);
});

app.get("/products/altavoces", (req, res) => {
  const products = loadProductsKey(KEY_ALTAVOCES);
  res.json(products);
});

// Buscar por texto: /products/search?q=lente
app.get("/products/altavoces/search", (req, res) => {
  const q = (req.query.q || "").toLowerCase();
  const filtered = filterProductsKey(KEY_ALTAVOCES, q);
  res.json(filtered);
});



// // Buscar por precio máximo: /products/maxprice?value=500
// app.get("/products/maxprice", (req, res) => {
//   const max = parseFloat(req.query.value || "0");
//   const products = loadProducts().filter((p) => {
//     const priceNum = parseFloat(p.price?.replace(/[^\d.,]/g, "").replace(",", "."));
//     return !isNaN(priceNum) && priceNum <= max;
//   });
  
//   res.json(products);
// });

app.listen(PORT, () => {
  console.log(`🚀 Servidor API en http://localhost:${PORT}`);
});
