import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { orderWebsite, contactAddress, contactRegistrationNumber, contactWebsite, orderDesignLogos, orderHeaderLogo, primaryProductPhoto, needsOrderSheet, type OrderDesignItem } from "@/lib/orderVisualization";
import seal from "@/assets/order-sheet-seal.png.asset.json";
import brandFooter from "@/assets/order-sheet-brand-footer.png.asset.json";
import ilzePhoto from "@/assets/ilze-eisaka.jpg";
import "./order-sheet.css";
import { normalCase, splitContactName } from "@/lib/orderSheetName";
import { orderSheetLanguage } from "@/lib/orderSheetLanguage";
import { orderSheetText } from "@/i18n/orderSheet";

interface Props {
  order: { order_number: string; customer_name: string | null; customer_email: string; customer_phone: string | null; company_name: string | null; vat_number: string | null; shipping_address: string | null; shipping_city?: string | null; shipping_postal_code?: string | null; shipping_country?: string | null; notes?: string | null; order_items: OrderDesignItem[] };
  date: string;
  registrationNumber: string;
  eventName: string;
  eventDate: string;
  contactPhoto?: string;
  clientLogo?: string;
  onLanguageChange?: (lang: string) => void;
  onProductNamesChange?: (names: Record<string, string>) => void;
}

const mockupAttempts = new Set<string>();
const VARIANT_SHEET_LABELS = [
  "Baltā šokolāde · bordo apdruka",
  "Tumšā šokolāde · zelta burti",
  "Baltā šokolāde · melni burti",
  "Baltā šokolāde · tumši sarkani burti",
] as const;

function DocumentImage({ src, alt, className, unavailable }: { src: string; alt: string; className: string; unavailable: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? <p className="text-sm text-muted-foreground">{alt}: {unavailable}</p> : <img src={src} alt={alt} className={className} crossOrigin="anonymous" onError={() => setFailed(true)} />;
}

function ContactDetails({ name, title, company, website, email, phone, address, locality, registration, vat }: {
  name: string; title?: string; company?: string | null; website?: string; email?: string;
  phone?: string | null; address?: string | null; locality?: string; registration?: string; vat?: string;
}) {
  return <div className="order-sheet-details">
    <strong data-contact-field="name">{name || "—"}</strong>
    <p data-contact-field="title" className="order-sheet-role">{title || "—"}</p>
    <p data-contact-field="company">{company || "—"}</p>
    <p data-contact-field="website">{website || "—"}</p>
    <p data-contact-field="email">{email || "—"}</p>
    <p data-contact-field="phone">{phone || "—"}</p>
    <p data-contact-field="address">{address || "—"}</p>
    <p data-contact-field="locality">{locality || "—"}</p>
    <p data-contact-field="registration">{registration || "—"}</p>
    <p data-contact-field="vat">{vat || "—"}</p>
  </div>;
}

export default function OrderVisualizationDocument({ order: fullOrder, date, registrationNumber, eventName, eventDate, contactPhoto, clientLogo, onLanguageChange, onProductNamesChange }: Props) {
  const order = useMemo(() => ({ ...fullOrder, order_items: fullOrder.order_items.filter(needsOrderSheet) }), [fullOrder]);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [photoPairs, setPhotoPairs] = useState<Record<string, string[]>>({});
  const [variantSheets, setVariantSheets] = useState<Record<string, { label: string; src: string }[]>>({});
  const [logoUrls, setLogoUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [language, setLanguage] = useState("lv");
  const [names, setNames] = useState<Record<string, string>>({});
  const tx = orderSheetText(language);
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError(false);
      try {
        const productIds = [...new Set(order.order_items.flatMap(item => item.product_id ? [item.product_id] : []))];
        const missingSlugs = [...new Set(order.order_items.flatMap(item => !item.product_id && item.product_slug ? [item.product_slug] : []))];
        const slugIds: Record<string, string> = {};
        if (missingSlugs.length) {
          const { data, error } = await supabase.from("products").select("id,slug").in("slug", missingSlugs);
          if (error) throw error;
          data?.forEach(product => { slugIds[product.slug] = product.id; productIds.push(product.id); });
        }
        const nextPhotos: Record<string, string> = {};
        if (productIds.length) {
          const { data: products, error: productError } = await supabase.from("products").select("id,name,name_i18n").in("id", productIds);
          if (productError) throw productError;
          const lang = orderSheetLanguage(order.order_items.map(item => ({ ...item, product_id: item.product_id || slugIds[item.product_slug ?? ""] })), products ?? [], { vatNumber: (order as { vat_number?: string | null }).vat_number });
          const translated: Record<string, string> = {};
          for (const item of order.order_items) {
            const product = (products ?? []).find(p => p.id === (item.product_id || slugIds[item.product_slug ?? ""]));
            const i18n = product?.name_i18n as Record<string, unknown> | null | undefined;
            const name = lang === "lv" ? product?.name : i18n?.[lang] ?? (lang !== "lv" ? i18n?.en : undefined);
            if (typeof name === "string" && name.trim()) translated[item.id] = name.trim();
          }
          if (active) { setLanguage(lang); setNames(translated); onLanguageChange?.(lang); onProductNamesChange?.(translated); }
          const { data, error } = await supabase.from("product_images").select("product_id,url,is_primary,sort_order").in("product_id", productIds);
          if (error) throw error;
          for (const item of order.order_items) {
            const id = item.product_id || slugIds[item.product_slug ?? ""];
            const photo = primaryProductPhoto((data ?? []).filter(image => image.product_id === id));
            if (photo) nextPhotos[item.id] = photo;
          }
        }
        const nextLogos: Record<string, string> = {};
        for (const item of order.order_items) {
          for (const logo of orderDesignLogos(item)) {
            const match = logo.url.match(/\/storage\/v1\/object\/(?:public|sign)\/customer-logos\/([^?]+)/);
            if (match?.[1]) {
              const { data, error } = await supabase.storage.from("customer-logos").createSignedUrl(decodeURIComponent(match[1]), 3600);
              if (error) throw error;
              nextLogos[logo.url] = data.signedUrl;
            } else nextLogos[logo.url] = logo.url;
          }
        }
        // Client-logo mockups replace the catalog photo as the large image; generate missing ones once.
        const itemIds = order.order_items.map(item => item.id);
        const { data: mockups } = await supabase.from("order_item_mockups").select("order_item_id,storage_path").in("order_item_id", itemIds);
        const nextPairs: Record<string, string[]> = {};
        const nextVariants: Record<string, { label: string; src: string }[]> = {};
        for (const m of mockups ?? []) {
          const { data } = await supabase.storage.from("customer-logos").createSignedUrl(m.storage_path, 3600);
          if (data?.signedUrl) nextPhotos[m.order_item_id] = data.signedUrl;
          // This saved pair has separate private originals alongside its legacy composite.
          if (m.storage_path.endsWith("-irina-edik.png")) {
            const pair = await Promise.all(["irina", "edik"].map(async name => {
              const { data, error } = await supabase.storage.from("customer-logos").createSignedUrl(m.storage_path.replace(/-irina-edik\.png$/, `-${name}-${name === "irina" ? "matched2" : "equal"}.png`), 3600);
              return error ? null : data?.signedUrl;
            }));
            if (pair.every(Boolean)) nextPairs[m.order_item_id] = pair as string[];
          }
          if (m.storage_path.endsWith("-all-variants-16.png")) {
            const pages = await Promise.all(VARIANT_SHEET_LABELS.map(async (label, idx) => {
              const suffix = idx === 1 ? "-variant-2-warmgold.png" : `-variant-${idx + 1}.png`;
              const { data, error } = await supabase.storage.from("customer-logos").createSignedUrl(m.storage_path.replace(/-all-variants-16\.png$/, suffix), 3600);
              return error || !data?.signedUrl ? null : { label, src: data.signedUrl };
            }));
            if (pages.every(Boolean)) nextVariants[m.order_item_id] = pages as { label: string; src: string }[];
          }
        }
        if (active) { setPhotos(nextPhotos); setPhotoPairs(nextPairs); setVariantSheets(nextVariants); setLogoUrls(nextLogos); }
        const missing = itemIds.filter(id => !(mockups ?? []).some(m => m.order_item_id === id) && nextPhotos[id] && !mockupAttempts.has(`${id}:${clientLogo ? 1 : 0}`));
        for (const id of missing) {
          mockupAttempts.add(`${id}:${clientLogo ? 1 : 0}`);
          if (active) setGenerating(true);
          const { data: res } = await supabase.functions.invoke("order-item-mockup", { body: { orderItemId: id } });
          if (res?.storage_path) {
            const { data } = await supabase.storage.from("customer-logos").createSignedUrl(res.storage_path, 3600);
            if (data?.signedUrl && active) setPhotos(prev => ({ ...prev, [id]: data.signedUrl }));
          }
        }
        if (active) setGenerating(false);
      } catch { if (active) setError(true); }
      finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [order, onLanguageChange, onProductNamesChange, clientLogo]);

  const contact = splitContactName(order.customer_name);
  const contactName = contact.name || normalCase(order.company_name) || "—";
  const sellerAddress = contactAddress("Kandavas iela 29a", "Rīga", "LV-1083", "LV");
  const clientAddress = contactAddress(order.shipping_address, order.shipping_city, order.shipping_postal_code, order.shipping_country);
  const clientRegistration = contactRegistrationNumber(registrationNumber, order.vat_number);
  const headerLogo = orderHeaderLogo(clientLogo, order.order_items, logoUrls);
  const sheets = order.order_items.flatMap(item =>
    variantSheets[item.id]?.length
      ? variantSheets[item.id].map((variant, idx) => ({ key: `${item.id}-v${idx + 1}`, item, variant }))
      : [{ key: item.id, item, variant: null as { label: string; src: string } | null }]
  );

  return <div className="order-design order-sheet" lang={language} dir={["ar", "he", "fa", "ur"].includes(language) ? "rtl" : "ltr"}>
    {loading && <p role="status">{tx.loading}</p>}{generating && <p role="status" className="text-sm text-muted-foreground print:hidden">…</p>}{error && <p role="alert" className="text-destructive">{tx.imageUnavailable}</p>}
    {sheets.map(({ key, item, variant }, sheetIndex) => <article key={key} className="order-design-item order-sheet-page">
      <header className="order-sheet-header">
        <section>
          <h2 className="order-sheet-party-title">{tx.manufacturer}</h2>
          <div className="order-sheet-seller">
            <DocumentImage unavailable={tx.imageUnavailable} src={ilzePhoto} alt="Ilze Eisaka" className="order-sheet-person" />
            <ContactDetails name="ILZE EISAKA" title={tx.boardMember} company="Luxury Chocolate SIA"
              website="www.luxurychocolate.lv" email="info@luxurychocolate.lv" phone="+371 26 177 853"
              address={sellerAddress.address} locality={sellerAddress.locality}
              registration={`${tx.registration}: 40103921954`} vat={`${tx.vat}: LV40103921954`} />
          </div>
        </section>
        <div className="order-sheet-brand-row">
          <DocumentImage unavailable={tx.imageUnavailable} src={seal.url} alt="Luxury Chocolate" className="order-sheet-seal" />
          {headerLogo && <DocumentImage unavailable={tx.imageUnavailable} key={headerLogo} src={headerLogo} alt={tx.clientMedia} className="order-sheet-payer-logo" />}
        </div>
        <section className="order-sheet-client">
          <h2 className="order-sheet-party-title">{tx.client}</h2>
          <div className="order-sheet-seller order-sheet-seller-client">
          <div className="order-sheet-client-media">
              {contactPhoto && <DocumentImage unavailable={tx.imageUnavailable} key={contactPhoto} src={contactPhoto} alt={tx.client} className="order-sheet-person order-sheet-contact-photo" />}
            </div>
            <ContactDetails name={contactName} title={contact.title} company={normalCase(order.company_name)}
              website={orderWebsite(order.notes) ?? contactWebsite(order.customer_email)}
              email={order.customer_email} phone={order.customer_phone} address={clientAddress.address}
              locality={clientAddress.locality}
              registration={clientRegistration ? `${tx.registration}: ${clientRegistration}` : undefined}
              vat={order.vat_number ? `${tx.vat}: ${order.vat_number}` : undefined} />
          </div>
        </section>
      </header>
      <div className="order-sheet-title-row">
        {sheetIndex === 0 ? <h1 className="order-sheet-title">{tx.visualization}</h1> : <h2 className="order-sheet-title">{tx.visualization}</h2>}
        <p className="order-sheet-quantity">{tx.quantity}: {item.quantity} {tx.pieces}</p>
        <div className="order-sheet-dates"><p>{order.order_number}</p><p>{tx.prepared}: <span>{date}</span></p>{eventDate && <p>{tx.eventDate}: <span>{eventDate}</span></p>}</div>
      </div>
      <div>
        <h2 className="order-sheet-product-title">{names[item.id] ?? item.product_name}</h2>
        {variant && <p className="order-sheet-variant-label">{variant.label}</p>}
        <p className="order-sheet-product-meta">{(item.width_mm || item.height_mm) ? `${tx.size}: ${item.width_mm ?? "—"} × ${item.height_mm ?? "—"} mm` : ""}</p>
      </div>
      {(() => { const parts = (item.notes ?? "").split("\n").map(l => l.trim()).filter(l => /^(Sadalījums|Breakdown):/i.test(l)).flatMap(l => l.replace(/^(Sadalījums|Breakdown):\s*/i, "").split("·").map(x => x.trim()).filter(Boolean));
        return parts.length > 0 && <div className="order-sheet-quantity-breakdown" style={{ gridTemplateColumns: `repeat(${parts.length}, 1fr)` }}>{parts.map(x => <p key={x}>{x}</p>)}</div>; })()}
      {variant ? <DocumentImage unavailable={tx.imageUnavailable} src={variant.src} alt={`${names[item.id] ?? item.product_name} — ${variant.label}`} className="order-sheet-product-image order-sheet-variant-image" /> : photoPairs[item.id] ? <div className="order-sheet-product-pair">
        {photoPairs[item.id].map((src, index) => <DocumentImage key={src} unavailable={tx.imageUnavailable} src={src} alt={`${names[item.id] ?? item.product_name} — ${index === 0 ? "Irina" : "Ediks"}`} className="order-sheet-product-image" />)}
      </div> : photos[item.id] ? <DocumentImage unavailable={tx.imageUnavailable} src={photos[item.id]} alt={names[item.id] ?? item.product_name} className="order-sheet-product-image" /> : !loading && <p className="text-sm text-muted-foreground">{tx.imageUnavailable}</p>}
      {/* Client files and comments steer the mockup only; they are not printed on the Order Sheet. */}
      {eventName && <div className="order-sheet-notes"><p><b>{tx.event}:</b> {eventName}</p></div>}
      <footer className="order-sheet-footer"><DocumentImage unavailable={tx.imageUnavailable} src={brandFooter.url} alt="It's Choco Time · Royal Luxury Chocolate · Handmade from Belgian chocolate · Luxury Chocolate.lv" className="object-contain" /></footer>
    </article>)}
  </div>;
}