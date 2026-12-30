import type { PreviewData } from "@web-factory/runtime";
import type { IPageRenderer, PageOptions } from "../interfaces/IPageRenderer";

export class PageRenderer implements IPageRenderer {
  constructor(private readonly importMap: { imports: Record<string, string> }) {}

  render(data: PreviewData, { origin, stylesUrl, urls }: PageOptions): Response {
    const nonce = crypto.randomUUID();
    const html = `<!doctype html>
<html lang="${data.language}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Web Factory</title>
    <link rel="icon" href="data:," />
    <link rel="stylesheet" href="/astryx.css" />
    <link rel="stylesheet" href="${stylesUrl}" />
    <script type="importmap" nonce="${nonce}">${toInlineJson(this.importMap)}</script>
  </head>
  <body>
    <div id="root"></div>
    <script type="application/json" id="preview-data">${toInlineJson({ data, urls })}</script>
    <script type="module" src="/preview.js" crossorigin></script>
  </body>
</html>
`;
    return new Response(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "content-security-policy": createPolicy(origin, urls.flows, nonce),
      },
    });
  }
}

/** Block code is not trusted: it gets an origin of its own and can only talk to the backend of its project. */
function createPolicy(origin: string, flowUrl: string, nonce: string): string {
  return [
    // Links to other sites open in a new tab, outside the sandbox.
    "sandbox allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox",
    "default-src 'none'",
    `script-src ${origin} 'nonce-${nonce}'`,
    // Astryx themes and StyleX write inline styles.
    `style-src ${origin} 'unsafe-inline'`,
    `font-src ${origin}`,
    "img-src https: data:",
    `connect-src ${origin}${flowUrl}`,
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");
}

/** Text such as "</script>" in a prop must not end the script element. */
function toInlineJson(value: unknown): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}
