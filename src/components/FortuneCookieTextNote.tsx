import { Mail } from "lucide-react";
import { fortuneCookieTextNote } from "@/lib/fortuneCookies";

const FortuneCookieTextNote = ({ lang }: { lang: string }) => {
  const note = fortuneCookieTextNote(lang);

  return (
    <div className="mb-6 rounded-lg border border-primary/40 bg-primary/5 p-4">
      <p className="flex items-center gap-2 text-sm font-medium text-foreground mb-1">
        <Mail className="w-4 h-4 text-primary shrink-0" />
        {note.title}
      </p>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {note.body.split(note.email)[0]}
        <a href={`mailto:${note.email}`} className="text-primary underline underline-offset-4">
          {note.email}
        </a>
        {note.body.split(note.email)[1] ?? ""}
      </p>
    </div>
  );
};

export default FortuneCookieTextNote;
