// Decides how a guest's cart rows join the cart of the account they signed in to.
export interface CartRow {
  id: string;
  product_id: string;
  quantity: number;
  logo_url: string | null;
  notes: string | null;
  logos: unknown;
}

const isPlain = (row: CartRow) =>
  !row.logo_url && !(row.notes ?? "").trim() && (!Array.isArray(row.logos) || row.logos.length === 0);

export function planGuestCartMerge(guestRows: CartRow[], accountRows: CartRow[]) {
  const move: string[] = [];
  const remove: string[] = [];
  const quantities = new Map<string, number>();
  // One plain (no logo, no comment) row per product: the shop adds to it instead of creating another.
  const plainByProduct = new Map<string, { id: string; quantity: number; guest: boolean }>();
  for (const row of accountRows) {
    if (isPlain(row) && !plainByProduct.has(row.product_id)) {
      plainByProduct.set(row.product_id, { id: row.id, quantity: row.quantity, guest: false });
    }
  }
  for (const row of guestRows) {
    const target = isPlain(row) ? plainByProduct.get(row.product_id) : undefined;
    if (!target) {
      move.push(row.id);
      if (isPlain(row)) plainByProduct.set(row.product_id, { id: row.id, quantity: row.quantity, guest: true });
      continue;
    }
    target.quantity += row.quantity;
    quantities.set(target.id, target.quantity);
    remove.push(row.id);
  }
  return { move, remove, update: [...quantities].map(([id, quantity]) => ({ id, quantity })) };
}
