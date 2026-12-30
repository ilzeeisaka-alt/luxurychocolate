import { describe, expect, it } from "vitest";
import { planGuestCartMerge } from "../../supabase/functions/_shared/guest-cart";

const row = (id: string, product_id: string, quantity: number, extra = {}) =>
  ({ id, product_id, quantity, logo_url: null, notes: null, logos: [], ...extra });

describe("Guest cart moves to the account after sign-in", () => {
  it("moves every guest item into an empty account cart", () => {
    const plan = planGuestCartMerge([row("g1", "cookie", 30), row("g2", "bar", 2)], []);
    expect(plan).toEqual({ move: ["g1", "g2"], remove: [], update: [] });
  });
  it("adds the guest quantity to the same product already in the account cart", () => {
    const plan = planGuestCartMerge([row("g1", "cookie", 30)], [row("a1", "cookie", 5)]);
    expect(plan).toEqual({ move: [], remove: ["g1"], update: [{ id: "a1", quantity: 35 }] });
  });
  it("keeps items with a logo or comment as separate lines", () => {
    const plan = planGuestCartMerge(
      [row("g1", "cookie", 1, { logo_url: "https://x/logo.png", logos: [{ url: "https://x/logo.png" }] }), row("g2", "cookie", 3, { notes: "Zelta lentīte" })],
      [row("a1", "cookie", 5)],
    );
    expect(plan).toEqual({ move: ["g1", "g2"], remove: [], update: [] });
  });
});
