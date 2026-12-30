// Moves a guest's cart to the account the same browser just signed in to.
// The caller proves ownership of both sessions: the account JWT in Authorization
// and the guest's own access token in the body. Only anonymous guests are merged.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { planGuestCartMerge, type CartRow } from "../_shared/guest-cart.ts";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const Body = z.object({ guestToken: z.string().min(20).max(8192) });
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: me } = token ? await admin.auth.getUser(token) : { data: { user: null } };
    if (!me?.user || me.user.is_anonymous) return json({ error: "Unauthorized" }, 401);

    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);

    const { data: guest } = await admin.auth.getUser(parsed.data.guestToken);
    if (!guest?.user || !guest.user.is_anonymous) return json({ error: "Guest session is not valid" }, 403);
    if (guest.user.id === me.user.id) return json({ moved: 0 });

    const columns = "id, product_id, quantity, logo_url, notes, logos";
    const [guestCart, accountCart] = await Promise.all([
      admin.from("cart_items").select(columns).eq("user_id", guest.user.id).order("created_at"),
      admin.from("cart_items").select(columns).eq("user_id", me.user.id).order("created_at"),
    ]);
    if (guestCart.error) throw guestCart.error;
    if (accountCart.error) throw accountCart.error;
    const guestRows = (guestCart.data ?? []) as CartRow[];
    if (guestRows.length === 0) return json({ moved: 0 });

    const plan = planGuestCartMerge(guestRows, (accountCart.data ?? []) as CartRow[]);
    // Move first, so a failure part-way never loses a guest's item.
    if (plan.move.length) {
      const { error } = await admin.from("cart_items").update({ user_id: me.user.id })
        .in("id", plan.move).eq("user_id", guest.user.id);
      if (error) throw error;
    }
    for (const { id, quantity } of plan.update) {
      const { error } = await admin.from("cart_items").update({ quantity }).eq("id", id).eq("user_id", me.user.id);
      if (error) throw error;
    }
    if (plan.remove.length) {
      const { error } = await admin.from("cart_items").delete().in("id", plan.remove).eq("user_id", guest.user.id);
      if (error) throw error;
    }
    return json({ moved: guestRows.length });
  } catch (error) {
    console.error("merge-guest-cart failed", error);
    return json({ error: "Could not move the cart" }, 500);
  }
});
