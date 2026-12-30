import Script from "next/script";
import { CF_BEACON_TOKEN, GA_MEASUREMENT_ID } from "@/lib/site-meta";

export const GA_SCRIPT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${GA_MEASUREMENT_ID}");document.addEventListener("click",function(e){if(e.target.closest('a[href^="mailto:"]'))gtag("event","email_click")},true);`;

export function Analytics() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
      <Script id="ga4-config" strategy="afterInteractive">
        {GA_SCRIPT}
      </Script>
      <Script
        src="https://static.cloudflareinsights.com/beacon.min.js"
        data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })}
        strategy="afterInteractive"
      />
    </>
  );
}
