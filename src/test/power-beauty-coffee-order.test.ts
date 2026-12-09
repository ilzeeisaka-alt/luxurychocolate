import { expect, it } from "vitest";

it("keeps Power & Beauty coffee chocolate published in the personalised advertising category", async () => {
  const env = import.meta.env;
  const response = await fetch(
    `${env.VITE_SUPABASE_URL}/rest/v1/products?category_id=eq.74aed29f-e0fd-4267-911a-00d7a85768aa&published=eq.true&id=eq.7d24c94b-d9c5-4461-a1b5-f68a8c07b4cd&select=id,price_cents,weight_grams`,
    { headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY } },
  );
  expect(response.ok).toBe(true);
  const products = await response.json();
  expect(products).toHaveLength(1);
  expect(products[0]).toMatchObject({ price_cents: 242, weight_grams: 7 });
});
