import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/** True only when the signed-in user has the protected admin role. */
export function useIsAdmin(userId: string | null | undefined): boolean {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    let cancelled = false;
    if (!userId) { setIsAdmin(false); return; }
    supabase
      .rpc("has_role", { _user_id: userId, _role: "admin" })
      .then(({ data }) => { if (!cancelled) setIsAdmin(data === true); });
    return () => { cancelled = true; };
  }, [userId]);
  return isAdmin;
}
