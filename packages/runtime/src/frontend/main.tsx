import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { Theme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import { StyleProvider } from "@web-factory/styles";
import { createRoot } from "react-dom/client";
import type { PreviewData, PreviewUrls } from "../PreviewData";
import { loadMessages } from "./loadMessages";
import { PreviewPage } from "./PreviewPage";
import { toPreviewUrl } from "./toPreviewUrl";

const root = document.getElementById("root");
const json = document.getElementById("preview-data")?.textContent;
if (!root || !json) throw new Error("The preview page is incomplete.");

const { data, urls } = JSON.parse(json) as { data: PreviewData; urls: PreviewUrls };

// Links hold the paths of the finished site, but the preview lives in a subfolder.
document.addEventListener("click", (event) => {
  // Many sites refuse to open inside the frame that Web Factory shows the preview in.
  const external = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="https:"]');
  if (external) external.target = "_blank";
  const url = toPreviewUrl(event, urls.pages);
  if (!url) return;
  event.preventDefault();
  location.assign(url);
});

const messages = await loadMessages(data.language, (language) => import(`${urls.locales}/${language}.js`));

const page = (
  <InternationalizationProvider locale={data.language} messages={messages}>
    <PreviewPage data={data} flowUrl={urls.flows} loadBlock={(use) => import(`${urls.blocks}/${use}.js`)} />
  </InternationalizationProvider>
);

createRoot(root).render(
  data.style ? (
    <StyleProvider style={data.style} minHeight="100dvh">
      {page}
    </StyleProvider>
  ) : (
    <Theme theme={neutralTheme}>{page}</Theme>
  ),
);
