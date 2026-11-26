import { Mail, MessageCircle, Send, User } from "lucide-react";
import { type Person, telegramHref, whatsappHref } from "@/lib/people";

function Line({ icon: Icon, value, href, label }: { icon: typeof User; value: string | null; href?: string | null; label: string }) {
  return (
    <li className="flex min-w-0 items-center gap-2.5 text-sm">
      <Icon className="size-4 shrink-0 text-primary" aria-hidden />
      {value && <span className="sr-only">{label}: </span>}
      {value ? (
        href ? (
          <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="truncate text-primary hover:underline">
            {value}
          </a>
        ) : (
          <span className="truncate text-ink">{value}</span>
        )
      ) : (
        <span className="truncate text-subtle italic">{label} not added yet</span>
      )}
    </li>
  );
}

/** A contact's details. Missing values show "Email not added yet" and so on so the layout stays the same while the list is filled in. */
export function PersonDetails({ person, showTelegram = false }: { person: Person; showTelegram?: boolean }) {
  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{person.role}</p>
      <ul className="mt-2 space-y-2">
        <Line icon={User} label="Name" value={person.name} />
        <Line icon={Mail} label="Email" value={person.email} href={person.email ? `mailto:${person.email}` : null} />
        <Line icon={MessageCircle} label="WhatsApp" value={person.whatsapp} href={person.whatsapp ? whatsappHref(person.whatsapp) : null} />
        {showTelegram && <Line icon={Send} label="Telegram" value={person.telegram ?? null} href={person.telegram ? telegramHref(person.telegram) : null} />}
      </ul>
    </div>
  );
}
