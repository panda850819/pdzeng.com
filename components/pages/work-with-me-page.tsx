import { ExtLink } from "@/components/ext-link";
import { HTML_LANG, type Locale } from "@/lib/i18n";
import { meetingHref } from "@/lib/site-links";
import { workWithMeByLocale, workWithMeUpdated } from "@/lib/work-with-me-data";

export function WorkWithMePage({ locale }: { locale: Locale }) {
  const t = workWithMeByLocale[locale];
  return (
    <div className="page page-read" lang={HTML_LANG[locale]}>
      <h1 className="page-title font-display text-2xl font-bold">
        {t.title}
        <span className="page-tagline">{t.tagline}</span>
      </h1>
      <div className="faq">
        {t.faqs.map((item, i) => (
          <details key={item.q} name="faq" open={i === 0}>
            <summary>{item.q}</summary>
            {item.a.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </details>
        ))}
      </div>
      <p className="faq-cta">{t.ctaLead}</p>
      <p className="faq-cta-action">
        <ExtLink className="faq-cta-link" href={meetingHref} locale={locale} arrow>
          {t.cta}
        </ExtLink>
      </p>
      <p className="now-updated tabular-nums">{`${t.updated}${workWithMeUpdated}`}</p>
    </div>
  );
}
