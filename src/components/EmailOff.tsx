import type { ReactNode } from 'react';

/**
 * Keeps Cloudflare's Email Address Obfuscation (Scrape Shield) away from the
 * addresses inside it.
 *
 * With that feature on, Cloudflare rewrites every address in the HTML on its
 * way out — the text becomes «[email protected]», a mailto link becomes a link
 * to /cdn-cgi/l/email-protection — and adds a script that puts the address
 * back in the browser. On this site that script is blocked by the CSP (it
 * carries no nonce), and the page React receives is no longer the page the
 * server rendered: on every page, through the footer, hydration failed with
 * error #418 and React redrew the whole document in the browser, while the
 * address itself stayed unreadable — in the footer, on Collaboriamo and in the
 * privacy notice, where it is the data controller's contact (docs/20, C1).
 *
 * Cloudflare skips whatever sits between the comments `<!--email_off-->` and
 * `<!--/email_off-->`. React cannot write a comment, so each one is the inner
 * HTML of an empty hidden span on either side of the content: the address and
 * its link stay ordinary React elements, and the HTML that reaches the browser
 * is the one the server sent. Nothing is lost by it: the address is already in
 * plain text in the structured data and in the page's own data, which
 * Cloudflare never rewrites.
 */
const off = { __html: '<!--email_off-->' };
const on = { __html: '<!--/email_off-->' };

export function EmailOff({ children }: { children: ReactNode }) {
  return (
    <>
      <span hidden dangerouslySetInnerHTML={off} />
      {children}
      <span hidden dangerouslySetInnerHTML={on} />
    </>
  );
}
