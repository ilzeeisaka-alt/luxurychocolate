import { useEffect, useRef, useState } from "react";
import { FileDown, Upload, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const BUCKET = "order-print-files";

/** Admin-only print-ready design files stored privately per order. */
export default function PrintFilesControl({ orderId }: { orderId: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<string[]>([]);
  const load = async () => {
    const { data } = await supabase.storage.from(BUCKET).list(orderId);
    setFiles((data ?? []).filter((f) => f.name && !f.name.startsWith(".")).map((f) => f.name));
  };
  useEffect(() => { void load(); }, [orderId]);
  const open = async (name: string) => {
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(`${orderId}/${name}`, 600, { download: name });
    if (error || !data) return toast.error("Neizdevās atvērt drukas failu.");
    window.open(data.signedUrl, "_blank");
  };
  const upload = async (file: File) => {
    const { error } = await supabase.storage.from(BUCKET).upload(`${orderId}/${file.name}`, file, { upsert: true });
    if (error) return toast.error("Neizdevās augšupielādēt drukas failu.");
    toast.success("Drukas fails pievienots."); void load();
  };
  const remove = async (name: string) => {
    if (!confirm(`Dzēst ${name}?`)) return;
    await supabase.storage.from(BUCKET).remove([`${orderId}/${name}`]); void load();
  };
  return (
    <div className="no-print mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-border p-3 text-sm">
      <span className="font-medium">Drukas faili:</span>
      {files.map((name) => (
        <span key={name} className="inline-flex items-center gap-1">
          <Button size="sm" variant="secondary" onClick={() => open(name)}><FileDown className="mr-1 h-4 w-4" />{name}</Button>
          <Button size="icon" variant="ghost" aria-label={`Dzēst ${name}`} onClick={() => remove(name)}><Trash2 className="h-4 w-4" /></Button>
        </span>
      ))}
      <Button size="sm" variant="outline" onClick={() => input.current?.click()}><Upload className="mr-1 h-4 w-4" />Pievienot</Button>
      <input ref={input} type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ""; }} />
    </div>
  );
}
