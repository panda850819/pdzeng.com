import type { AnchorHTMLAttributes, ReactNode } from "react";
import { Icon } from "@/components/icon";
import { ui, type Locale } from "@/lib/i18n";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "target" | "rel"> & {
  href: string;
  locale?: Locale;
  arrow?: boolean;
  me?: boolean;
  children: ReactNode;
};

export function NewTabNote({ locale = "zh" }: { locale?: Locale }) {
  return <span className="sr-only">{ui[locale].newTab}</span>;
}

export function ExtLink({ href, locale = "zh", arrow = false, me = false, children, ...rest }: Props) {
  return (
    <a href={href} target="_blank" rel={me ? "me noreferrer" : "noreferrer"} {...rest}>
      {children}
      {arrow && <Icon name="arrow-up-right" className="ext" />}
      <NewTabNote locale={locale} />
    </a>
  );
}
