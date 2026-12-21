import type { Plugin } from "vite";
import { MAX_PRODUCT_PAGES, renderProductHtml } from "./productSeoHtml";
import type { SeoProduct } from "../src/lib/productSeo";

export function productSeoPlugin(connection: { url: string; key: string }): Plugin {
  return {
    name: "product-seo-html",
    enforce: "post",
    apply: "build",
    async generateBundle(_options, bundle) {
      const shell = bundle["index.html"];
      if (!shell || shell.type !== "asset") throw new Error("Product SEO: compiled app shell is missing.");
      if (!connection.url || !connection.key) throw new Error("Product SEO: public catalog connection is missing.");
      const headers = { apikey: connection.key, Authorization: `Bearer ${connection.key}` };
      const products: Array<SeoProduct & { product_images: Array<{ url: string; is_primary: boolean; sort_order: number }> }> = [];
      const select = "id,slug,name,name_i18n,short_description,description,seo_title,seo_description,seo_title_i18n,seo_description_i18n,price_cents,currency,in_stock,product_images(url,is_primary,sort_order)";
      for (let offset = 0; ; offset += 500) {
        const response = await fetch(`${connection.url}/rest/v1/products?published=eq.true&select=${encodeURIComponent(select)}&order=id&limit=500&offset=${offset}`, { headers, signal: AbortSignal.timeout(30000) });
        if (!response.ok) throw new Error(`Product SEO: public catalog request failed (${response.status}).`);
        const rows = await response.json() as typeof products;
        products.push(...rows);
        if (products.length > MAX_PRODUCT_PAGES) throw new Error(`Product SEO: exceeds the safe ${MAX_PRODUCT_PAGES} page limit.`);
        if (rows.length < 500) break;
      }
      for (const product of products) {
        if (!/^[\p{L}\p{N}_-]+$/u.test(product.slug)) throw new Error("Product SEO: invalid product URL segment.");
        const images = [...product.product_images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order).map(image => image.url);
        this.emitFile({ type: "asset", fileName: `veikals/${product.slug}/index.html`, source: renderProductHtml(String(shell.source), product, images) });
      }
      console.info(`Product SEO: ${products.length} public product HTML pages generated.`);
    },
  };
}