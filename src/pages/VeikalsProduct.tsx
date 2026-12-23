import { useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ShoppingCart, Upload, Check, Scale } from "lucide-react";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import ProductLogoModal from "@/components/ProductLogoModal";
import ProductVisualization from "@/components/ProductVisualization";
import ProductPriceProposal from "@/components/ProductPriceProposal";
import ProductImageViewer, { imageViewerLabels } from "@/components/ProductImageViewer";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSeo } from "@/hooks/useSeo";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useCurrentLang, pickI18n } from "@/i18n/useCurrentLang";
import { tUI } from "@/i18n/uiStrings";
import { ensurePrepFeeForPrintedProduct } from "@/lib/prepFee";
import { ensureSessionUser } from "@/lib/ensureSession";
import FortuneCookieTextNote from "@/components/FortuneCookieTextNote";
import { isFortuneCookieProduct } from "@/lib/fortuneCookies";
import { productSeo, productStructuredData } from "@/lib/productSeo";
import { formatWeightKg } from "@/lib/weight";
import { isPrepFeeProduct, showsPreparationInfo } from "@/lib/prepFee";
import PreparationFeeNote from "@/components/PreparationFeeNote";
import OrderNowNote from "@/components/OrderNowNote";
import ProductDeliveryNote from "@/components/ProductDeliveryNote";
import ChocolateChoiceNote from "@/components/ChocolateChoiceNote";
import ChocolatePrintingNote from "@/components/ChocolatePrintingNote";
import { showsChocolatePrinting } from "@/lib/chocolatePrinting";
import { showsChocolateChoice } from "../../supabase/functions/ai-chat/chocolate-choice";


const formatPrice = (cents: number, currency = "EUR") =>
  new Intl.NumberFormat("lv-LV", { style: "currency", currency }).format(cents / 100);

const VeikalsProduct = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const lang = useCurrentLang();
  const t = tUI(lang);

  const [activeImg, setActiveImg] = useState(0);
  const [viewer, setViewer] = useState<{ images: string[]; index: number; title: string } | null>(null);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [pendingLogo, setPendingLogo] = useState<File | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["product-detail", slug],
    enabled: !!slug,
    queryFn: async () => {
      if (!slug) return null;
      const { data: product, error } = await supabase
        .from("products")
        .select("*, product_categories(slug, name, name_i18n)")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      if (error) throw error;
      if (!product) return null;
      const { data: images } = await supabase
        .from("product_images")
        .select("url, alt_text, is_primary, sort_order")
        .eq("product_id", product.id)
        .order("is_primary", { ascending: false })
        .order("sort_order", { ascending: true });
      return { product, images: images ?? [] };
    },
  });

  const variantGroup = (data?.product?.metadata as { variant_group?: string } | null)?.variant_group ?? null;
  const { data: variants } = useQuery({
    queryKey: ["product-variants", variantGroup, data?.product?.id],
    enabled: !!variantGroup && !!data?.product?.id,
    queryFn: async () => {
      if (!data?.product || !variantGroup) return [];
      const { data: rows, error } = await supabase
        .from("products")
        .select("id, slug, name, name_i18n, price_cents, currency, weight_grams")
        .eq("published", true)
        .contains("metadata", { variant_group: variantGroup })
        .neq("id", data.product.id)
        .order("weight_grams", { ascending: true });
      if (error) throw error;
      const ids = (rows ?? []).map((r) => r.id);
      if (ids.length === 0) return [] as Array<typeof rows[number] & { image?: string }>;
      const { data: imgs } = await supabase
        .from("product_images")
        .select("product_id, url, is_primary, sort_order")
        .in("product_id", ids)
        .order("is_primary", { ascending: false })
        .order("sort_order", { ascending: true });
      const imgByProduct = new Map<string, string>();
      for (const img of imgs ?? []) {
        if (!imgByProduct.has(img.product_id)) imgByProduct.set(img.product_id, img.url);
      }
      return (rows ?? []).map((r) => ({ ...r, image: imgByProduct.get(r.id) }));
    },
  });

  // Same-category products — gives every product several internal links (SEO).
  const categoryId = data?.product?.category_id ?? null;
  const { data: related } = useQuery({
    queryKey: ["product-related", categoryId, data?.product?.id],
    enabled: !!categoryId && !!data?.product?.id,
    queryFn: async () => {
      if (!data?.product || !categoryId) return [];
      const { data: rows, error } = await supabase
        .from("products")
        .select("id, slug, name, name_i18n")
        .eq("published", true)
        .eq("category_id", categoryId)
        .neq("id", data.product.id)
        .limit(12);
      if (error) throw error;
      return rows ?? [];
    },
  });

  const seo = data?.product ? productSeo(data.product, lang) : null;
  useSeo({
    title: seo?.title ?? "Produkts — Luxury Chocolate",
    description: seo?.description ?? "Luxury Chocolate produktu katalogs.",
    path: `/veikals/${slug ?? ""}`,
    exact: true,
    structuredData: data?.product ? productStructuredData(data.product, lang, data.images.map(image => image.url)) : undefined,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 pt-44 md:pt-48 pb-16">
          <div className="grid md:grid-cols-2 gap-10">
            <div className="aspect-square bg-card rounded-xl animate-pulse" />
            <div className="space-y-4">
              <div className="h-8 bg-card rounded animate-pulse w-3/4" />
              <div className="h-6 bg-card rounded animate-pulse w-1/3" />
              <div className="h-24 bg-card rounded animate-pulse" />
            </div>
          </div>
        </main>
        <FooterSection />
      </div>
    );
  }

  if (!data?.product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 pt-44 md:pt-48 pb-16 text-center">
          <h1 className="text-3xl text-foreground mb-4">Produkts nav atrasts</h1>
          <Link to="/veikals" className="text-primary hover:underline">
            ← Atpakaļ uz veikalu
          </Link>
        </main>
        <FooterSection />
      </div>
    );
  }

  const { product, images } = data;
  const mainImage = images[activeImg]?.url;
  const localizedName = pickI18n(product.name_i18n as Record<string, unknown> | null, lang, product.name);
  const localizedShort = pickI18n(product.short_description_i18n as Record<string, unknown> | null, lang, product.short_description ?? "");
  const localizedDesc = pickI18n(product.description_i18n as Record<string, unknown> | null, lang, product.description ?? "");
  const localizedIngredients = pickI18n(product.ingredients_i18n as Record<string, unknown> | null, lang, product.ingredients ?? "");
  const localizedCatName = product.product_categories
    ? pickI18n((product.product_categories as { name_i18n?: Record<string, unknown> | null }).name_i18n ?? null, lang, product.product_categories.name)
    : "";

  const isPrepService = isPrepFeeProduct({ id: product.id, slug: product.slug, name: product.name });

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      const activeUser = user ?? (await ensureSessionUser());
      const { data: existing, error: fetchError } = await supabase
        .from("cart_items")
        .select("id, quantity")
        .eq("user_id", activeUser.id)
        .eq("product_id", product.id)
        .is("logo_url", null)
        .maybeSingle();
      if (fetchError) throw fetchError;

      if (existing) {
        const { error: updateError } = await supabase
          .from("cart_items")
          .update({ quantity: existing.quantity + qty })
          .eq("id", existing.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase.from("cart_items").insert({
          user_id: activeUser.id,
          product_id: product.id,
          quantity: qty,
        });
        if (insertError) throw insertError;
      }
      await ensurePrepFeeForPrintedProduct(activeUser.id, product.id);
      toast({
        title: t.addedToCart,
        description: product.weight_grams
          ? `${localizedName} · ${formatWeightKg(product.weight_grams * qty, lang)}`
          : localizedName,
      });
      window.dispatchEvent(new Event("cart-updated"));
    } catch (e) {
      toast({
        title: t.errorTitle,
        description: (e as Error).message || t.addToCartError,
        variant: "destructive",
      });

    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-44 md:pt-48 pb-16">
        <Link
          to={`/veikals${lang !== "lv" ? `?lang=${lang}` : ""}`}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-8 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> {t.backToShop}
        </Link>


        <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
          {/* Gallery */}
          <div>
            <div className="bg-card rounded-xl overflow-hidden mb-4">
              {mainImage ? (
                <Button variant="ghost" className="w-full h-auto p-0 cursor-zoom-in hover:bg-transparent block" aria-label={imageViewerLabels(lang).open} title={imageViewerLabels(lang).open}
                  onClick={() => setViewer({ images: images.map((image) => image.url), index: activeImg, title: localizedName })}>
                <img
                  src={mainImage}
                  alt={images[activeImg]?.alt_text || localizedName}
                  className="w-full h-auto object-contain"
                />
                </Button>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  {t.noImage}
                </div>

              )}
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {images.slice(0, 10).map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImg(i)}
                    className={cn(
                      "aspect-square bg-card rounded-md overflow-hidden border-2 transition-colors",
                      activeImg === i ? "border-primary" : "border-transparent hover:border-border"
                    )}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-contain" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
            {(() => {
              const meta = product.metadata as { video_url?: string; video_poster?: string; video_url_en?: string; video_poster_en?: string; video_orientation?: string } | null;
              const videoUrl = lang !== "lv" && meta?.video_url_en ? meta.video_url_en : meta?.video_url;
              const videoPoster = lang !== "lv" && meta?.video_poster_en ? meta.video_poster_en : meta?.video_poster;
              return videoUrl ? (
                <video className={cn("mt-4 mx-auto max-h-[80vh] rounded-xl bg-muted object-contain", meta.video_orientation === "portrait" ? "w-auto max-w-full aspect-[9/16]" : "w-full")} src={videoUrl} poster={videoPoster} controls playsInline preload="none" aria-label={localizedName} />
              ) : null;
            })()}
          </div>

          {/* Info */}
          <div>
            {product.product_categories && (
              <Link
                to={`/veikals?category=${product.product_categories.slug}${lang !== "lv" ? `&lang=${lang}` : ""}`}
                className="inline-block text-xs uppercase tracking-[0.15em] text-primary mb-3 hover:underline"
              >
                {localizedCatName}
              </Link>
            )}

            <h1 className="text-3xl sm:text-4xl text-foreground mb-4">{localizedName}</h1>

            <div className={cn("flex items-baseline gap-3", product.weight_grams ? "mb-2" : "mb-6")}>
              <span className="text-3xl font-medium text-primary">
                {formatPrice(product.price_cents, product.currency)}
              </span>
              {product.prices_include_vat && (
                <span className="text-xs text-muted-foreground">{t.vatIncluded}</span>
              )}
            </div>

            {product.weight_grams ? (
              <p className="mb-6 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                <Scale className="h-4 w-4 shrink-0 text-primary" />
                <span>
                  {t.weight}: {formatWeightKg(product.weight_grams, lang)}
                </span>
                {qty > 1 ? (
                  <span>
                    · {t.totalWeight}: {formatWeightKg(product.weight_grams * qty, lang)}
                  </span>
                ) : null}
              </p>
            ) : null}

            {localizedShort && (
              <p className="text-muted-foreground mb-6 leading-relaxed">{localizedShort}</p>
            )}

            {isFortuneCookieProduct({
              slug: product.slug,
              name: product.name,
              categorySlug: product.product_categories?.slug ?? null,
            }) && <FortuneCookieTextNote lang={lang} />}

            {showsPreparationInfo({ id: product.id, slug: product.slug, name: product.name, categorySlug: product.product_categories?.slug }) && <PreparationFeeNote lang={lang} />}

            {showsChocolateChoice({ slug: product.slug, categorySlug: product.product_categories?.slug }) && <ChocolateChoiceNote lang={lang} />}

            {showsChocolatePrinting({ slug: product.slug, name: product.name, categorySlug: product.product_categories?.slug }) && <ChocolatePrintingNote lang={lang} />}

            <OrderNowNote lang={lang} />
            <ProductDeliveryNote lang={lang} />

            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
              <Check className="w-4 h-4 text-primary" />
              <span>
                {product.in_stock ? t.inStock : t.madeToOrder}
                {` · ${({
                  lv: "Izgatavošana un piegāde pēc vienošanās. Ļoti steidzamiem pasūtījumiem iespējama arī izgatavošana un piegāde vienas dienas laikā — lūdzu, saskaņojiet iespēju ar mums.",
                  ru: "Изготовление и доставка по согласованию. Для очень срочных заказов возможны изготовление и доставка за один день — пожалуйста, согласуйте возможность с нами.",
                  et: "Valmistamine ja tarne kokkuleppel. Väga kiireloomuliste tellimuste puhul on võimalik ka valmistamine ja tarne ühe päeva jooksul — palun kinnitage võimalus meiega.",
                } as Record<string, string>)[lang] ?? "Production and delivery by agreement. For very urgent orders, production and delivery may also be possible within one day — please confirm availability with us."}`}
              </span>

            </div>

            {/* Qty + add */}
            <div className="mb-4 space-y-2"><ProductPriceProposal productId={product.id} productName={localizedName} priceCents={product.price_cents} currency={product.currency} quantity={qty} /><ProductVisualization productId={product.id} productName={localizedName} imageUrl={images[0]?.url ?? null} /></div>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center border border-border rounded-lg">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-11 text-lg hover:bg-card transition-colors"
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-14 h-11 bg-transparent text-center text-sm focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="w-10 h-11 text-lg hover:bg-card transition-colors"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={adding}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-lg h-11 px-6 text-sm font-medium tracking-wide uppercase transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
              >
                <ShoppingCart className="w-4 h-4" />
                {adding ? t.addingToCart : t.addToCart}
              </button>
            </div>

            {!isPrepService && (
              <>
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="w-full inline-flex items-center justify-center gap-2 border border-primary text-primary rounded-lg h-11 px-6 text-sm font-medium tracking-wide transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  <Upload className="w-4 h-4" />
                  {t.uploadLogoOrCustom}
                </button>

                <input
                  ref={logoInputRef}
                  type="file"
                  accept=".png,.gif,.jpg,.jpeg,.svg,.webp,.pdf,.cdr,.eps,.ai,.tiff,.tif,.bmp,.psd,.heic,.heif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setPendingLogo(file);
                    setOfferOpen(true);
                    if (logoInputRef.current) logoInputRef.current.value = '';
                  }}
                />
              </>
            )}


            {localizedDesc && (
              <div className="mt-10 pt-8 border-t border-border">
                <h2 className="text-lg text-foreground mb-3">{t.description}</h2>
                <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                  {localizedDesc}
                </div>
              </div>
            )}

            {localizedIngredients && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-foreground mb-2">Sastāvs</h3>
                <p className="text-sm text-muted-foreground">{localizedIngredients}</p>
              </div>
            )}
          </div>
        </div>

        {variants && variants.length > 0 && (
          <section className="mt-16 pt-10 border-t border-border">
            <h2 className="text-2xl text-foreground mb-6">
              {lang === "ru" ? "Другие варианты" : lang === "et" ? "Teised variandid" : "Citas versijas"}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {variants.map((v) => {
                const vName = pickI18n(v.name_i18n as Record<string, unknown> | null, lang, v.name);
                return (
                  <article
                    key={v.id}
                    className="group block bg-card rounded-xl overflow-hidden border border-border hover:border-primary transition-colors"
                  >
                    <div className="aspect-square bg-background overflow-hidden">
                      {v.image ? (
                        <Button variant="ghost" className="h-full w-full p-0 cursor-zoom-in hover:bg-transparent" aria-label={`${imageViewerLabels(lang).open}: ${vName}`} title={imageViewerLabels(lang).open}
                          onClick={() => { if (v.image) setViewer({ images: [v.image], index: 0, title: vName }); }}>
                        <img
                          src={v.image}
                          alt={vName}
                          className="w-full h-full object-contain"
                          loading="lazy"
                        />
                        </Button>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                          {t.noImage}
                        </div>
                      )}
                    </div>
                    <Link to={`/veikals/${v.slug}${lang !== "lv" ? `?lang=${lang}` : ""}`} className="block p-4">
                      <h3 className="text-sm text-foreground mb-2 line-clamp-2 min-h-[2.5rem]">{vName}</h3>
                      <div className="text-primary font-medium">
                        {formatPrice(v.price_cents, v.currency)}
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {related && related.length > 0 && (
          <section className="mt-16 pt-10 border-t border-border">
            <h2 className="text-xl text-foreground mb-4">
              {lang === "ru" ? "Похожие товары" : lang === "et" ? "Sarnased tooted" : "Līdzīgi produkti"}
            </h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-1.5">
              {related.map((r) => (
                <li key={r.id}>
                  <Link
                    to={`/veikals/${r.slug}${lang !== "lv" ? `?lang=${lang}` : ""}`}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {pickI18n(r.name_i18n as Record<string, unknown> | null, lang, r.name)}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to={`/katalogs${lang !== "lv" ? `?lang=${lang}` : ""}`}
              className="inline-block mt-6 text-sm text-primary hover:underline"
            >
              {lang === "ru" ? "Весь каталог" : lang === "et" ? "Kogu kataloog" : "Pilns produktu katalogs"} →
            </Link>
          </section>
        )}
      </main>
      <FooterSection />
      <ProductImageViewer images={viewer?.images ?? []} index={viewer?.index ?? null} title={viewer?.title ?? localizedName} onClose={() => setViewer(null)} onChangeIndex={(index) => setViewer((current) => current ? { ...current, index } : null)} />
      <ProductLogoModal
        open={offerOpen}
        onOpenChange={(v) => { setOfferOpen(v); if (!v) setPendingLogo(null); }}
        productId={product.id}
        productName={localizedName}
        initialFile={pendingLogo}
      />

    </div>
  );
};

export default VeikalsProduct;
