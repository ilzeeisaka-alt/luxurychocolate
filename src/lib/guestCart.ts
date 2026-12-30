import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

const KEY = "lc_guest_cart_session";

/**
 * Keeps a guest's cart when they register or sign in: remembers the latest
 * guest session, and once a real account is signed in on the same browser,
 * asks the backend to move that guest's cart to the account.
 */
export function syncGuestCart(session: Session | null) {
  if (!session?.user) return;
  try {
    if (session.user.is_anonymous) {
      localStorage.setItem(KEY, JSON.stringify({ id: session.user.id, token: session.access_token }));
      return;
    }
    const guest = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!guest?.token) return;
    localStorage.removeItem(KEY);
    if (guest.id === session.user.id) return;
    // Deferred: Supabase calls must not run inside the auth state callback.
    setTimeout(async () => {
      const { data, error } = await supabase.functions.invoke("merge-guest-cart", { body: { guestToken: guest.token } });
      if (error) { console.error("Guest cart was not moved", error); return; }
      if (!data?.moved) return;
      window.dispatchEvent(new Event("cart-updated"));
      window.dispatchEvent(new Event("cart-moved"));
    }, 0);
  } catch {
    // Blocked storage: the account simply starts with its own cart.
  }
}
