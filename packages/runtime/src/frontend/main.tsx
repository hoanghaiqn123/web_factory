import { Theme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import { createRoot } from "react-dom/client";
import type { PreviewData, PreviewUrls } from "../PreviewData";
import { PreviewPage } from "./PreviewPage";

const root = document.getElementById("root");
const json = document.getElementById("preview-data")?.textContent;
if (!root || !json) throw new Error("The preview page is incomplete.");

const { data, urls } = JSON.parse(json) as { data: PreviewData; urls: PreviewUrls };

createRoot(root).render(
  <Theme theme={neutralTheme}>
    <PreviewPage data={data} flowUrl={urls.flows} loadBlock={(use) => import(`${urls.blocks}/${use}.js`)} />
  </Theme>,
);
