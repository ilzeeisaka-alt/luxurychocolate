import { ensureSessionUser } from "@/lib/ensureSession";
import { useState, useRef, useEffect } from "react";
import { format } from "date-fns";
import { CalendarIcon, FileIcon, X, Upload } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useCurrentLang } from "@/i18n/useCurrentLang";
import { autoT } from "@/i18n/autoTranslate";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface OfferModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  autoOpenUpload?: boolean;
  initialFile?: File | null;
}

const copy = {
  formats: "Atbalstītie formāti:",
  tooLarge: "Fails nedrīkst pārsniegt 20MB",
  uploadFailed: "Neizdevās augšupielādēt logo:",
  thanks: "Paldies! Mēs ar Jums sazināsimies tuvākajā laikā.",
  sendError: "Kļūda nosūtot pieprasījumu. Lūdzu mēģiniet vēlreiz.",
  title: "Saņemt piedāvājumu",
  intro: "Aizpildiet formu — mēs sagatavosim individuālu piedāvājumu",
  quantity: "Aptuvenais skaits (neobligāti, piem., 250)",
  name: "Jūsu vārds",
  company: "Uzņēmums",
  email: "E-pasts",
  phone: "Telefona numurs (neobligāti)",
  size: "Vēlamais izmērs cm (piem., 10×5 cm)",
  packaging: "Vēlamais iepakojums (piem., kastīte, maisiņš)",
  usage: "Paredzētā pielietošana",
  event: "Pasākumam",
  regular: "Ikdienas lietošanai",
  eventDate: "Pasākuma datums",
  pickDate: "Izvēlieties datumu",
  message: "Ziņojums (neobligāti)",
  logo: "Jūsu logo (neobligāti)",
  upload: "Augšupielādēt logo",
  maxSize: "maks. 20MB",
  preview: "Priekšskatījums:",
  removeFile: "Noņemt failu",
  pdfPreview: "PDF priekšskatījums",
  noPreviewBefore: "Šim formātam",
  noPreviewAfter: "nav iespējams parādīt priekšskatījumu pārlūkā. Fails tiks nosūtīts mūsu dizaina komandai apstrādei.",
  sending: "Nosūta…",
  submit: "Nosūtīt pieprasījumu",
};

const inputClasses =
  "w-full rounded-lg bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground outline-none transition-shadow duration-200 focus:shadow-[0_0_0_2px_hsl(var(--ring))]";

const quantityOptions = [
  { value: "50–100", label: "50–100 gab." },
  { value: "100–500", label: "100–500 gab." },
  { value: "500+", label: "500+ gab." },
];

const OfferModal = ({ open, onOpenChange, autoOpenUpload, initialFile }: OfferModalProps) => {
  const lang = useCurrentLang();
  const t = autoT(copy, lang);
  const [loading, setLoading] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoPdfPreview, setLogoPdfPreview] = useState<string | null>(null);
  const [logoObjectUrl, setLogoObjectUrl] = useState<string | null>(null);
  const [logoObjectMime, setLogoObjectMime] = useState<string>("");
  const [usageType, setUsageType] = useState<string>("");
  const [eventDate, setEventDate] = useState<Date | undefined>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generatePreview = (file: File) => {
    const ext = '.' + (file.name.split('.').pop()?.toLowerCase() ?? '');
    const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.bmp', '.heic', '.heif', '.tiff', '.tif'];
    const isImage = file.type.startsWith('image/') || imageExtensions.includes(ext);
    const isPdf = file.type === 'application/pdf' || ext === '.pdf';
    if (isImage) {
      const reader = new FileReader();
      reader.onload = (ev) => setLogoPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    } else if (isPdf) {
      const url = URL.createObjectURL(file);
      setLogoPdfPreview(url);
    } else {
      // Generic fallback: let browser try to render (works for many formats, falls back gracefully)
      const url = URL.createObjectURL(file);
      setLogoObjectUrl(url);
      setLogoObjectMime(file.type || 'application/octet-stream');
    }
  };

  useEffect(() => {
    if (open && initialFile) {
      setLogoFile(initialFile);
      generatePreview(initialFile);
    } else if (open && autoOpenUpload) {
      const t = setTimeout(() => fileInputRef.current?.click(), 250);
      return () => clearTimeout(t);
    }
  }, [open, autoOpenUpload, initialFile]);

  useEffect(() => {
    return () => {
      if (logoPdfPreview) URL.revokeObjectURL(logoPdfPreview);
      if (logoObjectUrl) URL.revokeObjectURL(logoObjectUrl);
    };
  }, [logoPdfPreview, logoObjectUrl]);

  const resetAll = () => {
    removeLogo();
    setUsageType("");
    setEventDate(undefined);
  };

  const handleOpenChange = (val: boolean) => {
    if (!val) resetAll();
    onOpenChange(val);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file extension (broad support for design files)
    const allowedExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.pdf', '.cdr', '.eps', '.ai', '.tiff', '.tif', '.bmp', '.psd', '.heic', '.heif'];
    const ext = '.' + (file.name.split('.').pop()?.toLowerCase() ?? '');
    if (!allowedExtensions.includes(ext)) {
      toast.error(`${t.formats} PNG, JPG, GIF, SVG, WebP, PDF, CDR, EPS, AI, TIFF, BMP, PSD`);
      return;
    }

    // Validate file size (max 20MB)
    if (file.size > 20 * 1024 * 1024) {
      toast.error(t.tooLarge);
      return;
    }

    setLogoFile(file);
    setLogoPreview(null);
    if (logoPdfPreview) { URL.revokeObjectURL(logoPdfPreview); setLogoPdfPreview(null); }
    if (logoObjectUrl) { URL.revokeObjectURL(logoObjectUrl); setLogoObjectUrl(null); setLogoObjectMime(""); }
    generatePreview(file);
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
    if (logoPdfPreview) { URL.revokeObjectURL(logoPdfPreview); setLogoPdfPreview(null); }
    if (logoObjectUrl) { URL.revokeObjectURL(logoObjectUrl); setLogoObjectUrl(null); setLogoObjectMime(""); }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const name = (formData.get('name') as string).trim();
      const company = (formData.get('company') as string).trim();
      const email = (formData.get('email') as string).trim();
      const phone = (formData.get('phone') as string || '').trim();
      const size = (formData.get('size') as string).trim();
      const packaging = (formData.get('packaging') as string || '').trim();
      const purpose = usageType === "event" 
        ? `Pasākumam${eventDate ? ' — ' + format(eventDate, "dd.MM.yyyy") : ''}`
        : usageType === "regular" ? "Ikdienas pastāvīgai lietošanai" : "";
      const quantity = (formData.get('quantity') as string).trim();
      const message = (formData.get('message') as string).trim();

      let logoUrl: string | null = null;

      // Upload logo if provided
      if (logoFile) {
        await ensureSessionUser();
        const fileExt = logoFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('client-logos')
          .upload(fileName, logoFile, {
            contentType: logoFile.type || 'application/octet-stream',
            upsert: false,
          });

        if (uploadError) {
          console.error('Upload error:', uploadError);
          toast.error(`${t.uploadFailed} ${uploadError.message}`);
          setLoading(false);
          return;
        }

        const { data: urlData } = supabase.storage
          .from('client-logos')
          .getPublicUrl(fileName);

        logoUrl = urlData.publicUrl;
      }

      // Send email via edge function
      const { error } = await supabase.functions.invoke('send-logo-email', {
        body: { name, company, email, phone, size, packaging, purpose, quantity, message, logoUrl, lang },
      });

      if (error) {
        console.error('Function error:', error);
        throw error;
      }

      onOpenChange(false);
      toast.success(t.thanks);
      
      // Reset form
      removeLogo();
      setUsageType("");
      setEventDate(undefined);
    } catch (err) {
      console.error('Submit error:', err);
      toast.error(t.sendError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md bg-card border-border max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl text-foreground">{t.title}</DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {t.intro}
          </p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
              <input
                name="quantity"
                type="text"
                placeholder={t.quantity}
                maxLength={50}
                className={inputClasses}
                style={{ boxShadow: "0 0 0 1px hsl(var(--border))" }}
              />
              <input
                name="name"
                type="text"
                placeholder={t.name}
                required
                maxLength={100}
                className={inputClasses}
                style={{ boxShadow: "0 0 0 1px hsl(var(--border))" }}
              />
              <input
                name="company"
                type="text"
                placeholder={t.company}
                required
                maxLength={100}
                className={inputClasses}
                style={{ boxShadow: "0 0 0 1px hsl(var(--border))" }}
              />
              <input
                name="email"
                type="email"
                placeholder={t.email}
                required
                maxLength={255}
                className={inputClasses}
                style={{ boxShadow: "0 0 0 1px hsl(var(--border))" }}
              />
              <input
                name="phone"
                type="tel"
                placeholder={t.phone}
                maxLength={20}
                className={inputClasses}
                style={{ boxShadow: "0 0 0 1px hsl(var(--border))" }}
              />
              <input
                name="size"
                type="text"
                placeholder={t.size}
                maxLength={50}
                className={inputClasses}
                style={{ boxShadow: "0 0 0 1px hsl(var(--border))" }}
              />
              <input
                name="packaging"
                type="text"
                placeholder={t.packaging}
                maxLength={200}
                className={inputClasses}
                style={{ boxShadow: "0 0 0 1px hsl(var(--border))" }}
              />
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  {t.usage}
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setUsageType("event")}
                    className={cn(
                      "flex-1 rounded-lg px-4 py-3 text-sm font-medium transition-all",
                      usageType === "event"
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                    style={{ boxShadow: "0 0 0 1px hsl(var(--border))" }}
                  >
                    🎉 {t.event}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setUsageType("regular"); setEventDate(undefined); }}
                    className={cn(
                      "flex-1 rounded-lg px-4 py-3 text-sm font-medium transition-all",
                      usageType === "regular"
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                    style={{ boxShadow: "0 0 0 1px hsl(var(--border))" }}
                  >
                    🏢 {t.regular}
                  </button>
                </div>
              </div>
              {usageType === "event" && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">
                    {t.eventDate}
                  </label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal h-auto py-3",
                          !eventDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {eventDate ? format(eventDate, "dd.MM.yyyy") : t.pickDate}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={eventDate}
                        onSelect={setEventDate}
                        disabled={(date) => date < new Date()}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}
              <textarea
                name="message"
                placeholder={t.message}
                rows={3}
                maxLength={1000}
                className={`${inputClasses} resize-none`}
                style={{ boxShadow: "0 0 0 1px hsl(var(--border))" }}
              />

              {/* Logo upload */}
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  {t.logo}
                </label>
                {!logoFile ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full rounded-lg border-2 border-dashed border-border px-4 py-6 flex flex-col items-center gap-2 text-muted-foreground hover:border-primary/50 hover:text-foreground transition-colors"
                  >
                    <Upload className="w-6 h-6" />
                    <span className="text-sm">{t.upload}</span>
                    <span className="text-xs">PNG, JPG, GIF, SVG, WebP, PDF, CDR, EPS, AI, TIFF, BMP, PSD — {t.maxSize}</span>
                  </button>
                ) : (
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground mb-2">{t.preview}</p>
                    <div className="flex items-center gap-3">
                      {logoPreview ? (
                        <div className="w-16 h-16 rounded bg-background flex items-center justify-center overflow-hidden shrink-0">
                          <img
                            src={logoPreview}
                            alt="Logo preview"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded bg-muted flex items-center justify-center shrink-0">
                          <FileIcon className="w-7 h-7 text-muted-foreground" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground truncate font-medium">
                          {logoFile.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {(logoFile.size / 1024 / 1024).toFixed(2)} MB · {logoFile.name.split('.').pop()?.toUpperCase()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={removeLogo}
                        className="p-1.5 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground shrink-0"
                        title={t.removeFile}
                      >
                       <X className="w-4 h-4" />
                      </button>
                    </div>
                    {logoPdfPreview && (
                      <div className="mt-3 rounded overflow-hidden border border-border bg-background">
                        <iframe
                          src={logoPdfPreview}
                          title={t.pdfPreview}
                          className="w-full h-64"
                        />
                      </div>
                    )}
                    {logoObjectUrl && (
                      <div className="mt-3 rounded overflow-hidden border border-border bg-background">
                        <object
                          data={logoObjectUrl}
                          type={logoObjectMime}
                          className="w-full h-64"
                        >
                          <div className="p-4 text-xs text-muted-foreground text-center">
                            {t.noPreviewBefore} ({logoFile.name.split('.').pop()?.toUpperCase()}) {t.noPreviewAfter}
                          </div>
                        </object>
                      </div>
                    )}
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".png,.gif,.jpg,.jpeg,.svg,.webp,.pdf,.cdr,.eps,.ai,.tiff,.tif,.bmp,.psd,.heic,.heif"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-primary text-primary-foreground px-6 py-3 font-medium tracking-wide transition-all duration-200 active:scale-[0.98] disabled:opacity-60"
                style={{ boxShadow: "var(--shadow-button)" }}
              >
                {loading ? t.sending : t.submit}
              </button>
            </form>
      </DialogContent>
    </Dialog>
  );
};

export default OfferModal;
