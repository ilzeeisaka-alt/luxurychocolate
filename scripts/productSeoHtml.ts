import { productSeo, productStructuredData, plainProductText, type SeoProduct } from "../src/lib/productSeo";

export const MAX_PRODUCT_PAGES = 5000;

export function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Uses the compiled app shell, so the normal interactive shop replaces the public first paint. */
export function renderProductHtml(template: string, product: SeoProduct, images: string[] = []) {
  const seo = productSeo(product);
  let html = template.replace(/<title>[\s\S]*?<\/title>/gi, "")
    .replace(/<meta\b[^>]*(?:name|property)=["'](?:description|robots|og:title|og:description|og:url|og:type|twitter:title|twitter:description)["'][^>]*>/gi, "")
    .replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi, "");
  const json = JSON.stringify(productStructuredData(product, "lv", images)).replace(/</g, "\\u003c");
  const head = `<title>${escapeHtml(seo.title)}</title>
<meta name="description" content="${escapeHtml(seo.description)}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${escapeHtml(seo.url)}">
<meta property="og:title" content="${escapeHtml(seo.title)}">
<meta property="og:description" content="${escapeHtml(seo.description)}">
<meta property="og:url" content="${escapeHtml(seo.url)}">
<meta property="og:type" content="product">
<meta name="twitter:title" content="${escapeHtml(seo.title)}">
<meta name="twitter:description" content="${escapeHtml(seo.description)}">
<script id="product-schema" type="application/ld+json">${json}</script>`;
  const price = typeof product.price_cents === "number" ? `${(product.price_cents / 100).toFixed(2)} ${product.currency || "EUR"}` : "";
  const content = `<main class="container mx-auto px-4 py-16"><a href="/veikals">Luxury Chocolate — Veikals</a><h1>${escapeHtml(seo.name)}</h1><p>${escapeHtml(price)}</p>${images[0] ? `<img src="${escapeHtml(images[0])}" alt="${escapeHtml(seo.name)}" width="480">` : ""}<p>${escapeHtml(plainProductText(product.description || product.short_description || seo.description))}</p><a href="/katalogs.html">Produktu katalogs</a></main>`;
  html = html.replace("</head>", `${head}\n</head>`);
  return html.replace(/<div id="root"><\/div>/, `<div id="root">${content}</div>`);
}