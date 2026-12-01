// S/4HANA Cloud'da iki ayrı host var:
//   my123456.s4hana.cloud.sap      → Fiori/UI (kullanıcı girişi, SAML yönlendirmesi)
//   my123456-api.s4hana.cloud.sap  → OData/SOAP API (communication user + Basic auth)
// API çağrıları her zaman "-api" host'una gitmeli.

const UI_HOST_RE = /^(my\d+)(\.s4hana(?:\.ondemand\.com|\.cloud\.sap))$/i;

/** Base URL, S/4HANA Cloud'un UI host'unu (-api'siz) gösteriyorsa true döner. */
export function isS4UiHost(url: string): boolean {
  try {
    return UI_HOST_RE.test(new URL(url.trim()).hostname);
  } catch {
    return false;
  }
}

/** UI host'unu API host'una çevirir; uygun değilse null döner. */
export function toS4ApiBaseUrl(url: string): string | null {
  try {
    const u = new URL(url.trim());
    const m = u.hostname.match(UI_HOST_RE);
    if (!m) return null;
    return `${u.protocol}//${m[1]}-api${m[2]}`;
  } catch {
    return null;
  }
}
