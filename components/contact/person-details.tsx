import { Mail, MessageCircle, Phone, Send } from "lucide-react";
import { type Person, telegramHref, whatsappHref } from "@/lib/people";
import { cn } from "@/lib/utils";

const LINK = "text-primary hover:underline";

/** A contact's name, role, email and phone (with a WhatsApp link). Lines the contact sheet leaves empty are left out. */
export function PersonDetails({ person, showTelegram = false, className }: { person: Person; showTelegram?: boolean; className?: string }) {
  const whatsapp = person.whatsapp ? whatsappHref(person.whatsapp) : null;
  const telegram = showTelegram && person.telegram ? telegramHref(person.telegram) : null;
  const tel = person.whatsapp ? `tel:${person.whatsapp.replace(/[^\d+]/g, "")}` : null;

  return (
    <div className={cn("min-w-0", className)}>
      <p className="font-semibold text-ink">{person.name ?? <span className="font-normal text-muted-foreground">Contact not added yet</span>}</p>
      <p className="text-xs text-muted-foreground">{person.role}</p>
      <ul className="mt-3 space-y-1.5 text-sm">
        {person.email && (
          <li className="flex min-w-0 items-center gap-2">
            <Mail className="size-4 shrink-0 text-subtle" aria-hidden />
            <span className="sr-only">Email: </span>
            <a href={`mailto:${person.email}`} className={cn("truncate", LINK)}>
              {person.email}
            </a>
          </li>
        )}
        {person.whatsapp && (
          <li className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Phone className="size-4 shrink-0 text-subtle" aria-hidden />
            <span className="sr-only">Phone: </span>
            {tel ? (
              <a href={tel} className={cn("tabular-nums", LINK)}>
                {person.whatsapp}
              </a>
            ) : (
              <span className="text-ink tabular-nums">{person.whatsapp}</span>
            )}
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-ink hover:underline">
                <MessageCircle className="size-3.5" aria-hidden />
                WhatsApp
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </li>
        )}
        {telegram && (
          <li className="flex items-center gap-2">
            <Send className="size-4 shrink-0 text-subtle" aria-hidden />
            <span className="sr-only">Telegram: </span>
            <a href={telegram} target="_blank" rel="noopener noreferrer" className={LINK}>
              {person.telegram}
            </a>
          </li>
        )}
      </ul>
    </div>
  );
}
