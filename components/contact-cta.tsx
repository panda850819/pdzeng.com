import { ExtLink } from "@/components/ext-link";
import { ui, type Locale } from "@/lib/i18n";
import { meetingHref } from "@/lib/site-links";

export function ContactCta({ locale = "zh" }: { locale?: Locale }) {
  return (
    <ExtLink className="cta" href={meetingHref} locale={locale} arrow>
      {ui[locale].contact}
    </ExtLink>
  );
}
