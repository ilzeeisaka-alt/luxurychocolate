import { useMemo, useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, ChevronLeft, ChevronRight, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import ProductImageViewer, { imageViewerLabels } from "@/components/ProductImageViewer";
import ProductVisualization from "@/components/ProductVisualization";
import ProductPriceProposal from "@/components/ProductPriceProposal";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSeo } from "@/hooks/useSeo";
import { cn } from "@/lib/utils";
import { useCurrentLang, pickI18n } from "@/i18n/useCurrentLang";
import { tUI } from "@/i18n/uiStrings";
import FortuneCookieTextNote from "@/components/FortuneCookieTextNote";
import { FORTUNE_COOKIE_CATEGORY_SLUGS } from "@/lib/fortuneCookies";

const PAGE_SIZE = 24;

interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  product_count: number;
  parent_id: string | null;
}

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  price_cents: number;
  currency: string;
  short_description: string | null;
  category_id: string | null;
  image_url: string | null;
}

const formatPrice = (cents: number, currency = "EUR") =>
  new Intl.NumberFormat("lv-LV", { style: "currency", currency }).format(cents / 100);

const Veikals = () => {
  const [params, setParams] = useSearchParams();
  const lang = useCurrentLang();
  const ui = tUI(lang);
  const category = params.get("category") ?? "";
  const search = params.get("q") ?? "";
  const page = Math.max(1, parseInt(params.get("page") ?? "1", 10) || 1);
  const sort = params.get("sort") ?? "category";
  const [searchInput, setSearchInput] = useState(search);
  const [preview, setPreview] = useState<ProductRow | null>(null);

  useSeo({
    title: ui.shopTitle,
    description:
      "Pasūti premium šokolādes ar savu logo, dāvanu kastes, makarūnus un saldumus tiešsaistē. Bezmaksas skice 24h laikā.",
    path: "/veikals",
  });

  useEffect(() => setSearchInput(search), [search]);

  const update = (next: Record<string, string | null>) => {
    const merged = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => {
      if (v === null || v === "") merged.delete(k);
      else merged.set(k, v);
    });
    if (!("page" in next)) merged.delete("page");
    setParams(merged, { replace: false });
  };

  // Categories with counts
  const { data: categories = [] } = useQuery<CategoryRow[]>({
    queryKey: ["catalog-categories", lang],
    queryFn: async () => {
      const { data: cats } = await supabase
        .from("product_categories")
        .select("id, slug, name, name_i18n, sort_order, parent_id")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      const { data: prods } = await supabase
        .from("products")
        .select("category_id")
        .eq("published", true)
        .not("category_id", "is", null)
        .limit(1000);
      const counts = new Map<string, number>();
      (prods ?? []).forEach((p) => {
        if (p.category_id) counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1);
      });
      const mapped: CategoryRow[] = (cats ?? [])
        .map((c) => ({
          id: c.id,
          slug: c.slug,
          name: pickI18n(c.name_i18n as Record<string, unknown> | null, lang, c.name),
          product_count: counts.get(c.id) ?? 0,
          parent_id: (c as { parent_id: string | null }).parent_id ?? null,
        }))
        .filter((c) => c.product_count > 0);
      // Sakārto: apakškategorijas uzreiz aiz to virskategorijas
      const parents = mapped.filter((c) => !c.parent_id || !mapped.some((p) => p.id === c.parent_id));
      const ordered: CategoryRow[] = [];
      parents.forEach((p) => {
        ordered.push(p);
        mapped.filter((c) => c.parent_id === p.id).forEach((c) => ordered.push(c));
      });
      return ordered;
    },
  });

  const currentCategoryIds = useMemo(() => {
    const current = categories.find((c) => c.slug === category);
    if (!current) return null;
    const children = categories.filter((c) => c.parent_id === current.id).map((c) => c.id);
    return [current.id, ...children];
  }, [categories, category]);

  const currentCategoryId = currentCategoryIds?.[0] ?? null;

  // Aptuvenā ielādes laika atskaite, kamēr produkti vēl nav redzami
  const currentCategory = useMemo(
    () => categories.find((c) => c.slug === category) ?? null,
    [categories, category]
  );
  const estimateSeconds = useMemo(() => {
    const count = currentCategory?.product_count ?? 0;
    return Math.min(15, Math.max(2, Math.ceil(count / 20)));
  }, [currentCategory]);
  const [countdown, setCountdown] = useState(estimateSeconds);

  const { data, isLoading } = useQuery({
    queryKey: ["catalog-products", currentCategoryId, search, page, sort, category, lang],
    enabled: !category || currentCategoryId !== null || categories.length === 0,
    queryFn: async () => {
      let q = supabase
        .from("products")
        .select(
          "id, slug, name, name_i18n, price_cents, currency, short_description, short_description_i18n, category_id, product_categories(sort_order)",
          { count: "exact" }
        )
        .eq("published", true);

      if (currentCategoryIds && currentCategoryIds.length > 0) q = q.in("category_id", currentCategoryIds);
      if (search) q = q.or(`name.ilike.%${search}%,name_i18n->>${lang}.ilike.%${search}%`);
      // Kopējā skatā nerādīt katras kategorijas kopijas (izvēle/sagatavošana) — tikai oriģinālus
      if (!currentCategoryId && !search) {
        q = q.not("slug", "like", "tumsas-piena-sokolades-izvele-apdrukai-%");
        q = q.or("slug.not.like.sagatavosana-sokolades-razosanai-%,slug.eq.sagatavosana-sokolades-razosanai-sagatavosana-razosanai-u0s36v");
      }

      // Kārtošana pēc kategorijas secības (default), tad piespraustie + bildes
      if (sort === "category" && !currentCategoryId) {
        q = q.order("sort_order", { ascending: true, referencedTable: "product_categories", nullsFirst: false });
      }
      q = q.order("sort_order", { ascending: true });
      q = q.order("has_image", { ascending: false });
      switch (sort) {
        case "price-asc":
          q = q.order("price_cents", { ascending: true });
          break;
        case "price-desc":
          q = q.order("price_cents", { ascending: false });
          break;
        case "name":
          q = q.order("name", { ascending: true });
          break;
        case "newest":
          q = q.order("created_at", { ascending: false });
          break;
        default:
          // category — papildu kārtošana nav nepieciešama
          break;
      }

      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;
      const { data: prods, count } = await q.range(from, to);

      const ids = (prods ?? []).map((p) => p.id);
      let images = new Map<string, string>();
      if (ids.length) {
        const { data: imgs } = await supabase
          .from("product_images")
          .select("product_id, url, is_primary, sort_order")
          .in("product_id", ids)
          .order("is_primary", { ascending: false })
          .order("sort_order", { ascending: true });
        (imgs ?? []).forEach((i) => {
          if (!images.has(i.product_id)) images.set(i.product_id, i.url);
        });
      }

      const items: ProductRow[] = (prods ?? []).map((p) => ({
        id: p.id,
        slug: p.slug,
        name: pickI18n(p.name_i18n as Record<string, unknown> | null, lang, p.name),
        price_cents: p.price_cents,
        currency: p.currency,
        short_description: pickI18n(
          p.short_description_i18n as Record<string, unknown> | null,
          lang,
          p.short_description ?? ""
        ),
        category_id: p.category_id,
        image_url: images.get(p.id) ?? null,
      }));

      return { items, total: count ?? 0 };
    },
  });

  // Atskaite katru sekundi, kamēr produkti ielādējas
  useEffect(() => {
    if (!isLoading) return;
    setCountdown(estimateSeconds);
    const t = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [isLoading, estimateSeconds, category]);

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 pt-44 md:pt-48 pb-16">
        <header className="mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-primary mb-3">{ui.catalog}</p>
          <h1 className="text-4xl sm:text-5xl text-foreground mb-3">{ui.shopTitle}</h1>
          <p className="text-muted-foreground max-w-2xl">
            {total > 0 ? ui.productsCount(total) : ""} — {ui.shopTagline}
          </p>
        </header>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-64 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                update({ q: searchInput });
              }}
              className="relative mb-6"
            >
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={ui.searchProducts}
                className="w-full bg-card border border-border rounded-lg pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </form>

            <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground mb-3">{ui.categories}</p>
            <nav className="space-y-1 max-h-[60vh] overflow-y-auto pr-2">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    update({ category: c.slug });
                    if (window.innerWidth < 1024) {
                      setTimeout(() => document.getElementById("veikals-produkti")?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
                    }
                  }}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-between gap-2",
                    c.parent_id ? "pl-7 text-xs" : "",
                    category === c.slug
                      ? "bg-primary/15 text-primary font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-card"
                  )}
                >
                  <span className="truncate">{c.parent_id ? `— ${c.name}` : c.name}</span>
                  <span className="text-xs opacity-60">{c.product_count}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => update({ category: null })}
                className={cn(
                  "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                  !category
                    ? "bg-primary/15 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-card"
                )}
              >
                {ui.allProducts}
              </button>
            </nav>
          </aside>

          {/* Grid */}
          <section id="veikals-produkti" className="flex-1 min-w-0 scroll-mt-48">
            {FORTUNE_COOKIE_CATEGORY_SLUGS.includes(category) && (
              <div className="mb-6">
                <FortuneCookieTextNote lang={lang} />
              </div>
            )}
            {/* Active filters + sort */}
            <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                {category && (
                  <button
                    type="button"
                    onClick={() => update({ category: null })}
                    className="inline-flex items-center gap-1.5 text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full hover:bg-primary/20 transition-colors"
                  >
                    {categories.find((c) => c.slug === category)?.name ?? category}
                    <X className="w-3 h-3" />
                  </button>
                )}
                {search && (
                  <button
                    type="button"
                    onClick={() => update({ q: null })}
                    className="inline-flex items-center gap-1.5 text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full hover:bg-primary/20 transition-colors"
                  >
                    "{search}"
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <select
                value={sort}
                onChange={(e) => update({ sort: e.target.value })}
                className="bg-card border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="category">{ui.byCategory}</option>
                <option value="newest">{ui.newest}</option>
                <option value="price-asc">{ui.priceAsc}</option>
                <option value="price-desc">{ui.priceDesc}</option>
                <option value="name">{ui.name}</option>
              </select>
            </div>

            {isLoading ? (
              <div>
                <p className="mb-4 text-sm text-muted-foreground text-center" role="status">
                  {ui.loadingIn(countdown)}
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="aspect-square bg-card rounded-xl animate-pulse" />
                  ))}
                </div>
              </div>
            ) : items.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p className="text-lg mb-2">{ui.nothingFound}</p>
                <p className="text-sm">{ui.tryAnother}</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                  {items.map((p) => (
                    <article
                      key={p.id}
                      className="group block bg-card rounded-xl overflow-hidden border border-border/50 hover:border-primary/40 transition-all duration-300"
                    >
                      <div className="aspect-square bg-muted overflow-hidden">
                        {p.image_url ? (
                          <Button variant="ghost" className="h-full w-full p-0 cursor-zoom-in hover:bg-transparent" aria-label={`${imageViewerLabels(lang).open}: ${p.name}`} title={imageViewerLabels(lang).open} onClick={() => setPreview(p)}>
                           <img
                            src={p.image_url}
                            alt={p.name}
                            loading="lazy"
                            className="w-full h-full object-contain transition-transform duration-500"
                          />
                          </Button>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                            {ui.noImage}
                          </div>
                        )}
                      </div>
                      <Link to={`/veikals/${p.slug}${lang !== "lv" ? `?lang=${lang}` : ""}`} className="block p-4">
                        <h3 className="text-sm text-foreground line-clamp-2 mb-2 min-h-[2.5rem] group-hover:text-primary transition-colors">
                          {p.name}
                        </h3>
                        <p className="text-base font-medium text-primary">
                          {formatPrice(p.price_cents, p.currency)}
                        </p>
                      </Link>
                      <div className="px-3 pb-3 space-y-2"><ProductPriceProposal compact productId={p.id} productName={p.name} priceCents={p.price_cents} currency={p.currency} /><ProductVisualization compact productId={p.id} productName={p.name} imageUrl={p.image_url} /></div>
                    </article>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => update({ page: String(page - 1) })}
                      className="p-2 rounded-md border border-border disabled:opacity-30 hover:bg-card transition-colors"
                      aria-label={ui.prevPage}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-sm text-muted-foreground px-4">
                      {page} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => update({ page: String(page + 1) })}
                      className="p-2 rounded-md border border-border disabled:opacity-30 hover:bg-card transition-colors"
                      aria-label={ui.nextPage}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>

      <FooterSection />
      <ProductImageViewer images={preview?.image_url ? [preview.image_url] : []} index={preview ? 0 : null} title={preview?.name ?? ""} onClose={() => setPreview(null)} onChangeIndex={() => {}} />
    </div>
  );
};

export default Veikals;
