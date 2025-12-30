import fs from "fs";

const FILE = "products.json";

export function initStorage() {
  if (!fs.existsSync(FILE)) {
    fs.writeFileSync(FILE, JSON.stringify({}, null, 2));
  }
}

export function saveProduct(product) {
  const raw = fs.readFileSync(FILE);
  const db = JSON.parse(raw);

  const key = product.sku || product.url;
  db[key] = product;

  fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
}