import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { includedVatCents, isForeignVatNumber } from "../../supabase/functions/_shared/shop-payment-details";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Printer, ChevronLeft, Loader2, Download } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import logoUrl from "@/assets/luxury-chocolate-logo.jpg";
import chocoTimeUrl from "@/assets/its-choco-time.png";
import OrderVisualizationDocument from "@/components/admin/OrderVisualizationDocument";
import ContactPhotoControl from "@/components/admin/ContactPhotoControl";
import PrintFilesControl from "@/components/admin/PrintFilesControl";
import ClientLogoControl from "@/components/admin/ClientLogoControl";
import { Button } from "@/components/ui/button";
import { ownsOrder, canReuseOrderContact } from "@/lib/orderDocumentAccess";
import { orderVisualizationFilename, orderLogoBrand, type OrderDesignItem } from "@/lib/orderVisualization";
import { toast } from "sonner";

// Inserts a zero-width space after the first character so iOS cannot auto-detect
// the string as an email/phone and draw its link decoration (strikethrough) over it.
const undetectable = (s: string) => (s ? s.charAt(0) + "\u200B" + s.slice(1) : s);

interface OrderItem extends OrderDesignItem {
  id: string;
  product_name: string;
  quantity: number;
  unit_price_cents: number;
  total_price_cents: number;
  logo_url: string | null;
  logo_filename: string | null;
  logos: { url: string; filename: string; quantity?: number }[] | null;
}

interface Order {
  user_id: string | null;
  id: string;
  order_number: string;
  customer_email: string;
  customer_name: string | null;
  customer_phone: string | null;
  company_name: string | null;
  vat_number: string | null;
  shipping_address: string | null;
  notes: string | null;
  shipping_method: string | null;
  subtotal_cents: number;
  shipping_cents: number;
  tax_cents: number;
  total_cents: number;
  currency: string;
  created_at: string;
  status: string;
  order_items: OrderItem[];
}

const fmt = (cents: number, currency = "EUR") =>
  new Intl.NumberFormat("lv-LV", { style: "currency", currency }).format(cents / 100);

type DocType = "proforma" | "invoice" | "visualization";

const AdminInvoice = ({ customerView = false }: { customerView?: boolean }) => {
  const { orderId } = useParams<{ orderId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const docType = (searchParams.get("type") as DocType) || "proforma";
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const halfParam = (searchParams.get("half") as "none" | "prepay" | "postpay") || "none";
  // 50% split invoices are an administrator-only tool.
  const halfMode = isAdmin ? halfParam : "none";
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [regNr, setRegNr] = useState("");
  const [navHeight, setNavHeight] = useState(160);
  const [contactPhoto, setContactPhoto] = useState("");
  const [clientLogo, setClientLogo] = useState("");
  const [visualizationLanguage, setVisualizationLanguage] = useState("lv");
  const [visualizationNames, setVisualizationNames] = useState<Record<string, string>>({});
  // Invoices for buyers with a non-Latvian VAT number are issued in English.
  const invoiceVat = (order?.vat_number ?? "").replace(/\s+/g, "").toUpperCase();
  const en = docType !== "visualization" && /^[A-Z]{2}/.test(invoiceVat) && !invoiceVat.startsWith("LV");
  const L = (lv: string, enText: string) => (en ? enText : lv);
  // Latvian buyers always carry 21% VAT; saved zero tax is valid only for a foreign VAT number.
  const foreignVat = isForeignVatNumber(order?.vat_number);
  const vatCents = order ? order.tax_cents || includedVatCents(order.total_cents, order.vat_number) : 0;
  const [invoiceNames, setInvoiceNames] = useState<Record<string, string>>({});
  useEffect(() => {
    const nameLang = en ? "en" : docType === "visualization" && visualizationLanguage !== "lv" ? visualizationLanguage : "";
    if (!nameLang || !order) return;
    const ids = [...new Set(order.order_items.flatMap(i => i.product_id ? [i.product_id] : []))];
    if (!ids.length) return;
    void supabase.from("products").select("id,name_i18n").in("id", ids).then(({ data }) => {
      const next: Record<string, string> = {};
      for (const i of order.order_items) {
        const t = (data?.find(p => p.id === i.product_id)?.name_i18n as Record<string, unknown> | null)?.[nameLang];
        if (typeof t === "string" && t.trim()) next[i.id] = t.trim();
      }
      setInvoiceNames(next);
    });
  }, [en, order, docType, visualizationLanguage]);
  const dateLocale = docType === "visualization" ? visualizationLanguage : en ? "en-GB" : "lv-LV";
  const halfLabels = useMemo(() => {
    if (halfMode === "prepay")
      return { due: L("Priekšapmaksa 50% (pirms izpildes) apmaksai", "Prepayment 50% (before fulfilment) due"), other: L("Atlikušie 50% (pēc izpildes)", "Remaining 50% (after fulfilment)"), tag: "50prieksapmaksa" };
    if (halfMode === "postpay")
      return { due: L("Pēcapmaksa 50% (pēc izpildes) apmaksai", "Post-payment 50% (after fulfilment) due"), other: L("Priekšapmaksa 50% (pirms izpildes)", "Prepayment 50% (before fulfilment)"), tag: "50pecapmaksa" };
    return null;
  }, [halfMode, en]);

  useEffect(() => {
    const nav = document.getElementById("luxury-navigation");
    if (!nav) return;
    const measure = () => setNavHeight(Math.ceil(nav.getBoundingClientRect().height));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [loading]);

  useEffect(() => {
    if (!authLoading && !user) navigate(`/auth?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`, { replace: true });
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase.from("user_roles").select("role").eq("user_id", user.id).then(({ data }) => {
      setIsAdmin(!!data?.some((r) => r.role === "admin"));
    });
  }, [user]);

  const load = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    setClientLogo("");
    setContactPhoto("");
    setRegNr("");
    if (!user) return;
    let query = supabase.from("orders").select("*, order_items(*)").eq("id", orderId);
    if (customerView) query = query.eq("user_id", user.id);
    const { data } = await query.maybeSingle();
    setOrder(data && (!customerView || ownsOrder(user.id, data.user_id)) ? data as unknown as Order : null);
    // Try to load reg nr from profile
    if (data?.user_id) {
      const { data: p } = await supabase
        .from("profiles")
        .select("registration_number")
        .eq("user_id", data.user_id)
        .maybeSingle();
      if (p?.registration_number) setRegNr(p.registration_number);
    }
    if (data && (!customerView || ownsOrder(user.id, data.user_id))) {
      const savedRegistration = data.notes?.split("\n").find(line => line.startsWith("Reģistrācijas numurs: "))?.slice("Reģistrācijas numurs: ".length).trim();
      if (savedRegistration) setRegNr(savedRegistration);
      const { data: photo } = await supabase.from("order_contact_photos").select("storage_path").eq("order_id", data.id).maybeSingle();
      const { data: logo } = await supabase.from("order_client_logos").select("storage_path").eq("order_id", data.id).maybeSingle();
      let photoPath = photo?.storage_path;
      let logoPath = logo?.storage_path;
      if ((!photoPath || !logoPath) && data.user_id) {
        const { data: previous } = await supabase.from("orders")
          .select("id,user_id,company_name,customer_email,customer_name")
          .eq("user_id", data.user_id).eq("customer_email", data.customer_email)
          .neq("id", data.id).order("created_at", { ascending: false });
        const matching = (previous ?? []).filter(candidate => canReuseOrderContact(data, candidate, "logo"));
        if (matching.length) {
          const ids = matching.map(candidate => candidate.id);
          const [logos, photos] = await Promise.all([
            supabase.from("order_client_logos").select("order_id,storage_path").in("order_id", ids),
            supabase.from("order_contact_photos").select("order_id,storage_path").in("order_id", ids),
          ]);
          for (const candidate of matching) {
            logoPath ??= logos.data?.find(row => row.order_id === candidate.id)?.storage_path;
            if (canReuseOrderContact(data, candidate, "photo")) {
              photoPath ??= photos.data?.find(row => row.order_id === candidate.id)?.storage_path;
            }
            if (logoPath && photoPath) break;
          }
        }
      }
      await Promise.all([
        photoPath ? supabase.storage.from("customer-logos").createSignedUrl(photoPath, 3600).then(({ data: signed }) => { if (signed) setContactPhoto(signed.signedUrl); }) : Promise.resolve(),
        logoPath ? supabase.storage.from("customer-logos").createSignedUrl(logoPath, 3600).then(({ data: signed }) => { if (signed) setClientLogo(signed.signedUrl); }) : Promise.resolve(),
      ]);
    }
    setLoading(false);
  }, [orderId, customerView, user]);

  useEffect(() => { if (isAdmin || (customerView && user)) void load(); }, [isAdmin, customerView, user, load]);

  const docMeta = useMemo(() => {
    switch (docType) {
      case "visualization":
        return { title: "Pasūtījuma vizualizācija", prefix: "VIS", filePrefix: visualizationLanguage === "lv" ? "Vizualizacija" : visualizationLanguage === "ru" ? "Vizualizatsiya" : "Visualization" };
      case "invoice":
        return { title: "Rēķins-Pavadzīme", prefix: "INV", filePrefix: en ? "Invoice" : "Rekins-Pavadzime" };
      default:
        return { title: "Priekšapmaksas rēķins", prefix: "PRO", filePrefix: en ? "Prepayment-invoice" : "Prieksapmaksa" };
    }
  }, [docType, visualizationLanguage, en]);

  const invoiceNumber = useMemo(() => {
    if (!order) return "";
    return `${docMeta.prefix}-${order.order_number.replace("ORD-", "")}`;
  }, [order, docMeta]);

  const issueDateSource = order ? ((order as { issue_date?: string | null }).issue_date ?? order.created_at) : null;
  const dateStr = issueDateSource ? new Date(issueDateSource).toLocaleDateString(dateLocale) : "";
  const dueDate = useMemo(() => {
    if (!issueDateSource) return "";
    const d = new Date(issueDateSource);
    d.setDate(d.getDate() + 7);
    return d.toLocaleDateString("lv-LV");
  }, [issueDateSource]);

  // Pasākuma datums / laiks tiek saglabāts pasūtījuma piezīmēs, piem. "Pasākuma datums / laiks: 2026-08-19T10:00"
  const eventDateStr = useMemo(() => {
    const o = order as unknown as { notes?: string | null; event_date?: string | null } | null;
    const fmt = (val: string) => {
      const d = new Date(val.trim().replace(" ", "T"));
      if (isNaN(d.getTime())) return val.trim();
      const hasTime = /\d{2}:\d{2}/.test(val);
      return d.toLocaleString(dateLocale, hasTime ? { dateStyle: "short", timeStyle: "short" } : { dateStyle: "short" });
    };
    if (o?.event_date) return fmt(o.event_date);
    const raw = o?.notes ?? "";
    if (!raw) return "";
    const line = raw
      .split("\n")
      .find((l) => /pas[āa]kuma\s*datums/i.test(l));
    if (!line) return "";
    const value = line.split(/:(.+)/s)[1]?.trim() ?? "";
    return value ? fmt(value) : "";
  }, [order, dateLocale]);

  const eventNameStr = useMemo(() => {
    const raw = order?.notes ?? "";
    const line = raw
      .split("\n")
      .find((value) => /pas[āa]kuma\s*nosaukums/i.test(value));
    return line?.split(/:(.+)/s)[1]?.trim() ?? "";
  }, [order]);


  const invoiceRef = useRef<HTMLDivElement | null>(null);
  const [savingPdf, setSavingPdf] = useState(false);

  const filePrefix = halfMode === "prepay" ? L("Prieksapmaksa50", "Prepayment50") : halfMode === "postpay" ? L("Pecapmaksa50", "Postpayment50") : docMeta.filePrefix;
  const documentFilename = docType === "visualization"
    ? orderVisualizationFilename(docMeta.filePrefix, order?.company_name, (order?.order_items ?? []).map(item => ({ ...item, product_name: visualizationNames[item.id] ?? invoiceNames[item.id] ?? item.product_name })), orderLogoBrand(order?.notes, order?.customer_email))
    : `${filePrefix}_${invoiceNumber}`;

  // Always show the invoice file name as the page title, so browser print (Ctrl+P)
  // and the print dialog also suggest the correct file name.
  useEffect(() => {
    document.title = documentFilename;
  }, [documentFilename]);

  const handlePrint = async () => {
    if (docType === "visualization" && invoiceRef.current) {
      await document.fonts.ready;
      await Promise.all(Array.from(invoiceRef.current.querySelectorAll("img")).map(image => image.decode().catch(() => undefined)));
      if (invoiceRef.current.querySelector('[role="status"], [role="alert"]')) {
        toast.error("Vispirms sagaidiet attēlu ielādi vai novērsiet attēlu ielādes kļūdu.");
        return;
      }
    }
    const prev = document.title;
    document.title = documentFilename;
    const restore = () => {
      document.title = prev;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
  };
  const handleSavePdf = async () => {
    if (!invoiceRef.current) return;
    setSavingPdf(true);
    try {
      await document.fonts.ready;
      await Promise.all(Array.from(invoiceRef.current.querySelectorAll("img")).map(image => image.decode().catch(() => undefined)));
      if (invoiceRef.current.querySelector('[role="status"], [role="alert"]')) {
        toast.error("Vispirms sagaidiet attēlu ielādi vai novērsiet attēlu ielādes kļūdu.");
        return;
      }
      if (docType === "visualization") {
        const sheets = Array.from(invoiceRef.current.querySelectorAll<HTMLElement>(".order-sheet-page"));
        const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
        for (const [index, sheet] of sheets.entries()) {
          const canvas = await html2canvas(sheet, {
            scale: 2, useCORS: true, windowWidth: 1280,
            onclone: (_document, clonedSheet) => {
              clonedSheet.style.width = "746px";
              clonedSheet.style.margin = "0";
              clonedSheet.style.border = "none";
              // Wider manufacturer column moves the logos right so website/email stay on one line.
              const header = clonedSheet.querySelector<HTMLElement>(".order-sheet-header");
              if (header) header.style.gridTemplateColumns = "minmax(0, 1.3fr) minmax(0, 0.95fr) minmax(0, 1.15fr)";
              clonedSheet.querySelectorAll<HTMLElement>('.order-sheet-header [data-contact-field="website"], .order-sheet-header [data-contact-field="email"]').forEach((el) => { el.style.whiteSpace = "nowrap"; });
              // html2canvas ignores object-fit, so size contained images to their natural ratio to avoid squeezed logos.
              const originals = Array.from(sheet.querySelectorAll("img"));
              const clones = Array.from(clonedSheet.querySelectorAll("img"));
              const boxes = clones.map((img) => img.getBoundingClientRect());
              clones.forEach((img, i) => {
                const src = originals[i];
                if (!src || !src.naturalWidth || getComputedStyle(src).objectFit !== "contain") return;
                const box = boxes[i];
                const ratio = src.naturalWidth / src.naturalHeight;
                const w = Math.min(box.width, box.height * ratio), h = w / ratio;
                img.style.objectFit = "fill"; img.style.width = `${w}px`; img.style.height = `${h}px`;
                img.style.flex = "0 0 auto"; img.style.maxWidth = "none"; img.style.minHeight = "0";
                img.style.margin = `${(box.height - h) / 2}px ${(box.width - w) / 2}px`;
              });
            },
          });
          if (index > 0) pdf.addPage();
          const width = Math.min(194, (canvas.width * 281) / canvas.height);
          const height = (canvas.height * width) / canvas.width;
          pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", (210 - width) / 2, 8, width, height, undefined, "FAST");
        }
        pdf.save(`${documentFilename}.pdf`);
        return;
      }
      const canvas = await html2canvas(invoiceRef.current, { scale: 1.5, backgroundColor: getComputedStyle(document.documentElement).getPropertyValue("--background").trim() ? getComputedStyle(invoiceRef.current).backgroundColor : null, useCORS: true });
      const imgData = canvas.toDataURL("image/jpeg", 0.82);
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgW = pageW;
      const imgH = (canvas.height * imgW) / canvas.width;
      let heightLeft = imgH;
      let y = 0;
      pdf.addImage(imgData, "JPEG", 0, y, imgW, imgH, undefined, "FAST");
      heightLeft -= pageH;
      while (heightLeft > 0) {
        y = heightLeft - imgH;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, y, imgW, imgH, undefined, "FAST");
        heightLeft -= pageH;
      }
      pdf.save(`${filePrefix}_${invoiceNumber}.pdf`);
    } catch {
      toast.error("Neizdevās saglabāt PDF. Mēģiniet vēlreiz vai izmantojiet drukāšanu.");
    } finally {
      setSavingPdf(false);
    }
  };

  if (authLoading || (!customerView && isAdmin === null) || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!customerView && !isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-foreground">
        Nav piekļuves.
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">
        Pasūtījums nav atrasts.
      </div>
    );
  }

  const currency = order.currency;

  return (
    <div className={`min-h-screen bg-background ${docType === "visualization" ? "order-sheet-print-layout" : ""}`}>
      <style>{`
        @media print {
          @page { size: A4; margin: 8mm; }
          html, body { background: white !important; }
          .no-print { display: none !important; }
          main { padding: 0 !important; max-width: none !important; }
          .print-area { box-shadow: none !important; border: none !important; padding: 0 !important; margin-left: auto !important; margin-right: auto !important; max-width: 186mm !important; }
          .print-area:not(:has(.order-sheet-page)) { min-height: 279mm; display: flex; flex-direction: column; justify-content: center; }
          .print-area:not(:has(.order-sheet-page)) * { font-size: 9.5px !important; line-height: 1.3 !important; }
          .print-area:not(:has(.order-sheet-page)) h1 { font-size: 15px !important; }
          .print-area:not(:has(.order-sheet-page)) .mb-8 { margin-bottom: 10px !important; }
          .print-area:not(:has(.order-sheet-page)) img.w-20 { width: 13mm !important; height: 13mm !important; }
          .print-area:not(:has(.order-sheet-page)) .py-2 { padding-top: 4px !important; padding-bottom: 4px !important; }
          .print-area:not(:has(.order-sheet-page)) .py-1 { padding-top: 2px !important; padding-bottom: 2px !important; }
          .print-area:not(:has(.order-sheet-page)) table td, .print-area:not(:has(.order-sheet-page)) table th { padding-top: 3px !important; padding-bottom: 3px !important; }
          .print-area:not(:has(.order-sheet-page)) .mt-6 { margin-top: 8px !important; }
          .print-area:not(:has(.order-sheet-page)) .mt-8 { margin-top: 10px !important; }
          .print-area:not(:has(.order-sheet-page)) .mt-10 { margin-top: 12px !important; }
          .print-area:not(:has(.order-sheet-page)) .mt-3 { margin-top: 4px !important; }
          .print-area:not(:has(.order-sheet-page)) .mt-4 { margin-top: 5px !important; }
          .print-area:not(:has(.order-sheet-page)) .pt-4 { padding-top: 6px !important; }
          .print-area:not(:has(.order-sheet-page)) .pt-6 { padding-top: 8px !important; }
          .print-area:not(:has(.order-sheet-page)) .gap-8 { gap: 12px !important; }
          .print-area:not(:has(.order-sheet-page)) .gap-10 { gap: 16px !important; }
          .print-area * { font-size: 11px !important; line-height: 1.35 !important; }
          .print-area h1 { font-size: 18px !important; }
          .print-tight { margin-top: 12px !important; }
          .sig-block { margin-top: 16px !important; padding-top: 10px !important; }
          .sig-block .h-6 { height: 14px !important; }
          .sig-block .mb-8 { margin-bottom: 18px !important; }
          .sig-block .mt-4 { margin-top: 6px !important; }
          .order-design-item { break-inside: avoid; }
          .order-design img { max-height: 100mm; }
        }
      `}</style>
      <div className="no-print"><Navbar /></div>
      <main className="container mx-auto px-4 pb-16 max-w-5xl" style={{ paddingTop: navHeight + 96 }}>
        <div className="no-print flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <button onClick={() => navigate(customerView ? "/account?tab=orders" : "/admin")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft className="w-4 h-4" /> {customerView ? "Mani pasūtījumi" : "Atpakaļ uz admin"}
          </button>
          <div className="flex flex-wrap gap-2 mr-0 sm:mr-8">
            <button onClick={handlePrint} className="flex items-center gap-2 rounded-lg border border-border bg-card text-foreground px-4 py-2.5 text-sm font-medium hover:bg-muted">
              <Printer className="w-4 h-4" /> Drukāt
            </button>
            <button onClick={handleSavePdf} disabled={savingPdf} className="flex items-center gap-2 rounded-lg border border-border bg-card text-foreground px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50">
              {savingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Saglabāt PDF
            </button>
          </div>
        </div>
        <div className="no-print mb-6 flex flex-wrap gap-2">
          {([
            { v: "proforma", l: "Priekšapmaksas rēķins" },
            { v: "invoice", l: "Rēķins-Pavadzīme" },
            { v: "visualization", l: "Pasūtījuma vizualizācija" },
          ] as { v: DocType; l: string }[]).filter(t => !customerView || t.v !== "invoice" || !["pending", "cancelled"].includes(order.status)).map((t) => (
            <Button
              key={t.v}
              onClick={() => setSearchParams(t.v === "visualization" || halfMode === "none" ? { type: t.v } : { type: t.v, half: halfMode })}
              className={`rounded-md border px-3 py-1.5 text-sm font-medium transition ${
                docType === t.v
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {t.l}
            </Button>
          ))}
          {isAdmin && docType !== "visualization" && ([
            { v: "prepay", l: "50% priekšapmaksas rēķins" },
            { v: "postpay", l: "50% pēcapmaksa rēķins" },
          ] as { v: "prepay" | "postpay"; l: string }[]).map((t) => (
            <button
              key={t.v}
              onClick={() => setSearchParams(halfMode === t.v ? { type: docType } : { type: docType, half: t.v })}
              className={`rounded-md border px-3 py-1.5 text-sm font-medium transition ${
                halfMode === t.v
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {t.l}
            </button>
          ))}
        </div>

        {(isAdmin || customerView) && docType === "visualization" && <ContactPhotoControl orderId={order.id} onChange={setContactPhoto} autoFind={!customerView} />}
        {isAdmin && docType === "visualization" && <PrintFilesControl orderId={order.id} />}
        {isAdmin && docType === "visualization" && <ClientLogoControl orderId={order.id} onChange={setClientLogo} />}
        <div ref={invoiceRef} className={`print-area bg-card text-card-foreground ${docType === "visualization" ? "" : "rounded-lg border border-border p-4 sm:p-10 shadow-sm"}`}>
          {docType === "visualization" ? <OrderVisualizationDocument order={order} date={dateStr} registrationNumber={regNr} eventName={eventNameStr} eventDate={eventDateStr} contactPhoto={contactPhoto} clientLogo={clientLogo} onLanguageChange={setVisualizationLanguage} onProductNamesChange={setVisualizationNames} /> : <>
          <div className="flex flex-col sm:flex-row sm:justify-between items-start mb-8 gap-6">
            <div className="flex items-start gap-4">
              <img src={logoUrl} alt="Luxury Chocolate" className="w-20 h-20 object-contain" crossOrigin="anonymous" />
              <img src={chocoTimeUrl} alt="It's choco time" className="w-20 h-20 object-contain" crossOrigin="anonymous" />
              <div>
                <h1 className="text-2xl font-bold">
                  {halfMode === "postpay"
                    ? L("Pēcapmaksas rēķins 50%", "Post-payment invoice 50%")
                    : halfMode === "prepay"
                      ? L("Priekšapmaksas rēķins 50%", "Prepayment invoice 50%")
                      : L(docMeta.title, docType === "invoice" ? "Invoice / Delivery note" : "Prepayment invoice")}
                </h1>
                <p className="text-sm mt-1">Nr. {invoiceNumber}</p>
                <p className="text-sm">{L("Pasūtījums", "Order")}: {order.order_number}</p>
                <p className="text-sm">{L("Izrakstīts", "Issued")}: {dateStr}</p>
                {docType === "proforma" && <p className="text-sm">{L("Apmaksas termiņš", "Payment due")}: {dueDate}</p>}
                {eventNameStr && <p className="text-sm font-medium">{L("Pasākuma nosaukums", "Event name")}: {eventNameStr}</p>}
                {eventDateStr && <p className="text-sm font-medium">{L("Pasākuma datums / laiks", "Event date / time")}: {eventDateStr}</p>}
              </div>
            </div>
            <div className="text-right text-sm">
              <p className="font-bold text-base">Luxury Chocolate SIA</p>
              <p>{L("PVN Reģ.nr.", "VAT reg. no.")} LV40103921954</p>
              <p>{L("Jur. adrese", "Legal address")}: Vircavas iela 9-8, Rīga, LV-1083</p>
              <p>{L("Fakt. adrese", "Actual address")}: Kandavas iela 29a-85, Rīga, LV-1083</p>
              <p>{undetectable("info@luxurychocolate.lv · +371 26 177 853")}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
            <div>
              <p className="font-bold mb-1 text-xs uppercase text-gray-500">{L("Pārdevējs", "Seller")}</p>
              <p className="font-medium">Luxury Chocolate SIA</p>
              <p>{L("Jur. adrese", "Legal address")}: Vircavas iela 9-8, Rīga, LV-1083</p>
              <p>{L("Fakt. adrese", "Actual address")}: Kandavas iela 29a-85, Rīga, LV-1083</p>
              <p>{L("PVN Reģ.nr.", "VAT reg. no.")} LV40103921954</p>
              <p>{L("Valdes locekle", "Board member")}: Ilze Eisaka</p>
            </div>
            <div>
              <p className="font-bold mb-1 text-xs uppercase text-gray-500">{L("Pircējs", "Buyer")}</p>
              <p className="font-medium">{order.company_name || order.customer_name || order.customer_email || (order.status === "pending" ? L("Pircēja dati nav ievadīti — maksājums nav pabeigts", "Buyer details not provided — payment not completed") : L("Privātpersona", "Private individual"))}</p>
              {regNr && <p>{L("Reģ. Nr.", "Reg. no.")} {regNr}</p>}
              {order.vat_number && <p>{L("PVN", "VAT")}: {order.vat_number}</p>}
              
              {order.customer_email && <p>{undetectable(order.customer_email)}</p>}
              {order.customer_phone && <p>{undetectable(order.customer_phone)}</p>}
              {order.shipping_address && <p className="mt-1"><span className="font-medium">{L("Piegādes adrese", "Delivery address")}:</span> {order.shipping_address}</p>}
              {eventNameStr && <p className="mt-1"><span className="font-medium">{L("Pasākuma nosaukums", "Event name")}:</span> {eventNameStr}</p>}
              {eventDateStr && <p className="mt-1"><span className="font-medium">{L("Pasākuma datums / laiks", "Event date / time")}:</span> {eventDateStr}</p>}
            </div>
          </div>

          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-black">
                <th className="text-left py-2">{L("Nosaukums", "Description")}</th>
                <th className="text-right py-2">{L("Daudz.", "Qty")}</th>
                <th className="text-right py-2">{L("Cena", "Price")}</th>
                <th className="text-right py-2">{L("Summa", "Amount")}</th>
              </tr>
            </thead>
            <tbody>
              {order.order_items.map((i) => {
                const logos = (i.logos && i.logos.length > 0)
                  ? i.logos
                  : (i.logo_url ? [{ url: i.logo_url, filename: i.logo_filename ?? "", quantity: i.quantity }] : []);
                return (
                  <tr key={i.id} className="border-b border-gray-200">
                    <td className="py-2">
                      {(en && invoiceNames[i.id]) || i.product_name}
                      {logos.length > 0 && (
                        <div className="text-xs text-gray-500 mt-1">
                          {logos.length === 1
                            ? `${L("ar Jūsu logo", "with your logo")}${logos[0].filename ? `: ${logos[0].filename}` : ""}`
                            : `${L("ar", "with")} ${logos.length} logo: ${logos.map((l) => l.filename || "—").join(", ")}`}
                        </div>
                      )}
                    </td>
                    <td className="text-right py-2">{i.quantity}</td>
                    <td className="text-right py-2">{fmt(i.unit_price_cents, currency)}</td>
                    <td className="text-right py-2">{fmt(i.total_price_cents, currency)}</td>
                  </tr>
                );
              })}
              {order.shipping_cents > 0 && (
                <tr className="border-b border-gray-200">
                  <td className="py-2">{L("Piegāde", "Delivery")}: {order.shipping_method || "—"}</td>
                  <td className="text-right py-2">1</td>
                  <td className="text-right py-2">{fmt(order.shipping_cents, currency)}</td>
                  <td className="text-right py-2">{fmt(order.shipping_cents, currency)}</td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="flex justify-end mt-6">
            <div className="w-72 text-sm">
              <div className="flex justify-between py-1"><span>{L("Summa bez PVN", "Subtotal excl. VAT")}:</span><span>{fmt(order.total_cents - vatCents, currency)}</span></div>
              <div className="flex justify-between py-1"><span>{L("PVN", "VAT")} {foreignVat ? "0%" : "21%"}:</span><span>{fmt(vatCents, currency)}</span></div>
              <div className="flex justify-between py-2 border-t-2 border-black font-bold text-base mt-1">
                <span>{L("Kopā", "Total")}:</span><span>{fmt(order.total_cents, currency)}</span>
              </div>
              {halfLabels ? (
                <>
                  <div className="flex justify-between py-2 border-t border-gray-300 font-bold text-base">
                    <span>{halfLabels.due}:</span><span>{fmt(Math.round(order.total_cents / 2), currency)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-gray-600">
                    <span>{halfLabels.other}:</span><span>{fmt(order.total_cents - Math.round(order.total_cents / 2), currency)}</span>
                  </div>
                </>
              ) : null}
            </div>
          </div>

          {docType === "proforma" && (
            <div className="mt-8 text-xs text-gray-600 border-t border-gray-200 pt-4">
              <p className="font-medium mb-1">{L("Apmaksa ar pārskaitījumu", "Payment by bank transfer")}:</p>
              <p>{L("Saņēmējs", "Beneficiary")}: Luxury Chocolate SIA</p>
              <p>{L("Reģ.nr.", "Reg. no.")}: LV40103921954</p>
              <p>{L("Banka", "Bank")}: AS Citadele banka · SWIFT: PARXLV22</p>
              <p>{L("Konts", "Account")}: LV88PARX0032054790002</p>
              <p className="mt-3">{undetectable(L("Pasūtījumu sāksim gatavot pēc apmaksas saņemšanas. Jautājumu gadījumā: info@luxurychocolate.lv", "We will start preparing your order once payment is received. Questions: info@luxurychocolate.lv"))}</p>
              <p className="mt-3 italic">{L("Šis ir priekšapmaksas (proforma) rēķins. Galīgais rēķins tiks izsniegts pēc apmaksas.", "This is a prepayment (proforma) invoice. The final invoice will be issued after payment.")}</p>
            </div>
          )}

          {docType === "invoice" && (
            <>
              <div className="mt-8 text-xs text-gray-600 border-t border-gray-200 pt-4">
                <p className="font-medium mb-1">{L("Apmaksa ar pārskaitījumu", "Payment by bank transfer")}:</p>
                <p>{L("Saņēmējs", "Beneficiary")}: Luxury Chocolate SIA</p>
                <p>{L("Reģ.nr.", "Reg. no.")}: LV40103921954</p>
                <p>{L("Banka", "Bank")}: AS Citadele banka · SWIFT: PARXLV22</p>
                <p>{L("Konts", "Account")}: LV88PARX0032054790002</p>
                <p className="mt-3">{L("Maksājuma uzdevumā lūdzam norādīt rēķina numuru", "Please state the invoice number in the payment reference:")} {invoiceNumber}.</p>
                <p className="mt-3 italic">{L("Rēķins-pavadzīme sagatavota elektroniski un ir derīga bez paraksta.", "This invoice was prepared electronically and is valid without a signature.")}</p>
              </div>
              <div className="sig-block mt-10 text-xs text-gray-700 border-t border-gray-200 pt-6">
                <div className="grid grid-cols-2 gap-10">
                  <div>
                    <p className="font-medium mb-8">{L("Preci nodeva", "Goods delivered by")}:</p>
                    <div className="border-b border-black h-6 flex items-end pb-0.5 font-medium">Ilze Eisaka</div>
                    <p className="mt-1 text-[10px] text-gray-500">{L("Vārds, uzvārds, paraksts", "Name, surname, signature")}</p>
                    <p className="mt-4">{L("Datums", "Date")}: {new Date().toLocaleDateString(en ? "en-GB" : "lv-LV")}</p>
                  </div>
                  <div>
                    <p className="font-medium mb-8">{L("Preci saņēma", "Goods received by")}:</p>
                    <div className="border-b border-black h-6" />
                    <p className="mt-1 text-[10px] text-gray-500">{L("Vārds, uzvārds, paraksts", "Name, surname, signature")}</p>
                    <p className="mt-4">{L("Datums", "Date")}: ____________________</p>
                  </div>
                </div>
              </div>
            </>
          )}
          </>}
        </div>
      </main>
      <div className="no-print"><FooterSection /></div>
    </div>
  );
};

export default AdminInvoice;
