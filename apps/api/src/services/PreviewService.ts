import { buildPageCss } from "@web-factory/compiler";
import type { Delivery, PreviewData } from "@web-factory/runtime";
import { checkPortData, matchesPath } from "@web-factory/schema";
import { AppError } from "../errors/AppError";
import type { IBackendLauncher } from "../interfaces/IBackendLauncher";
import type { IBlockRepository } from "../interfaces/IBlockRepository";
import type { IPreviewService } from "../interfaces/IPreviewService";
import type { IProjectService } from "../interfaces/IProjectService";
import type { IStyleRepository } from "../interfaces/IStyleRepository";
import type { Project } from "../models/Library";
import { findManifest, isFrontend, resolveBlock } from "./ProjectBlocks";

export class PreviewService implements IPreviewService {
  constructor(
    private readonly projectService: IProjectService,
    private readonly blockRepository: IBlockRepository,
    private readonly styleRepository: IStyleRepository,
    private readonly backendLauncher: IBackendLauncher,
  ) {}

  async getPage(projectId: string, path: string, styleId?: string): Promise<PreviewData> {
    const project = await this.projectService.load(projectId);
    const page = project.blueprint.pages.find((candidate) => matchesPath(candidate.path, path));
    if (!page) throw new AppError("page_not_found", 404, `Dự án "${projectId}" không có trang "${path}".`);

    const style = styleId ? await this.styleRepository.findById(styleId) : project.style;
    if (styleId && !style) throw new AppError("style_not_found", 404, `Không có phong cách "${styleId}".`);

    const connections = project.blueprint.connections.filter(({ from }) => isFrontend(project, from));
    return {
      language: project.blueprint.language,
      style,
      blocks: page.blocks.map((id) => toPreviewBlock(project, id)),
      links: connections.filter(({ to }) => isFrontend(project, to)),
      serverPorts: [...new Set(connections.filter(({ to }) => !isFrontend(project, to)).map(({ from }) => from))],
    };
  }

  async getStyles(projectId: string): Promise<string> {
    const { library } = await this.projectService.load(projectId);
    return buildPageCss([...library.values()].flatMap(({ cssRules }) => cssRules));
  }

  async getBlockCode(blockId: string): Promise<string> {
    const [block] = blockId.startsWith("fe.") ? await this.blockRepository.findByIds([blockId]) : [];
    if (!block) throw new AppError("block_not_found", 404, `Không có khối FE "${blockId}".`);
    return block.js;
  }

  async runFlow(projectId: string, from: string, data: unknown): Promise<Delivery[]> {
    const project = await this.projectService.load(projectId);
    const [id = "", port = ""] = from.split(".");
    const ports = findManifest(project, id)?.ports.out ?? {};
    const type = Object.hasOwn(ports, port) ? ports[port] : undefined;
    // Visitors may only start a flow where the page can. Otherwise they could call any backend block directly.
    if (!type || !isFrontend(project, from)) {
      throw new AppError("port_not_found", 404, `Không có cổng ra "${from}" trên giao diện.`);
    }
    const checked = checkPortData(type, data);
    if (!checked.ok) throw new AppError("invalid_data", 400, "Dữ liệu gửi đi không hợp lệ.", { details: checked.errors });
    return this.backendLauncher.run(project, from, checked.value);
  }
}

function toPreviewBlock(project: Project, id: string): PreviewData["blocks"][number] {
  const { manifest, props } = resolveBlock(project, id);
  return { id, use: manifest.id, props, outPorts: Object.keys(manifest.ports.out) };
}
