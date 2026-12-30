import { describeBlock, toBlueprintDraft } from "@web-factory/schema";
import type { Wireframe } from "@web-factory/schema";
import type { IAgentRunner } from "../interfaces/IAgentRunner";
import type { IBlockService } from "../interfaces/IBlockService";
import type { IProjectService } from "../interfaces/IProjectService";
import type { ISiteAgent } from "../interfaces/ISiteAgent";
import type { CreateToolbox } from "../interfaces/IToolbox";
import type { AgentResult, BuildSiteRequest } from "../models/Agent";

const MAX_TURNS = 8;

const RULES = `You finish websites that are made of blocks. You never write code.
The user approved a wireframe. Its pages, order and blocks are already set, so you only fill them in: call fill_wireframe with the props of every section, the be. blocks the site needs, and the connections. If it returns errors, call it again with only the parts that change. When it saves, you are done.

Rules:
- The wireframe wins when it differs from the request. Follow its summaries. When one is empty, write what fits the site.
- Keep texts short: one sentence for each text, and only as many list items as there are facts.
- Use only the blocks, props and ports listed below. Add no fe. blocks.
- Name be. blocks with letters and hyphens, such as "save-email".
- Connect every in and out port of every block, also the ones for failures. One port may have several connections: a saved row can go back to the form and also refresh a list.
- Write the site and the note in the language of the wireframe, whatever language the defaults are in. Leave out props whose default already fits.
- Name only the services, products and people that the request or the wireframe names, even if the list is short. Never invent facts such as an address, opening hours, prices or a phone number. Name in note the ones the user should give you.
- Never write placeholders such as "Add your address here". Leave that part out and ask for it in note. A required prop always needs a value, so use a fact you do have, such as the city for an address.
- Text must not promise what the site does not do. For example, a form that only saves an email does not send one.
- Links lead to a page such as "/menu" or to a section such as "#prices". Use only the pages and sections of the wireframe. The menu links to every page, also to pages its summary does not name.
- Keep note to one or two short sentences. Leave it out when there is nothing to say.`;

export class SiteAgent implements ISiteAgent {
  constructor(
    private readonly agentRunner: IAgentRunner,
    private readonly blockService: IBlockService,
    private readonly projectService: IProjectService,
    private readonly createToolbox: CreateToolbox<Wireframe>,
  ) {}

  async build({ projectId, provider, model, prompt, wireframe }: BuildSiteRequest): Promise<AgentResult> {
    const [backend, sections] = await Promise.all([
      this.blockService.list("be"),
      this.blockService.findManifests(wireframe.sections.map(({ use }) => use)),
      this.projectService.startDraft(projectId, toBlueprintDraft(wireframe)),
    ]);
    return this.agentRunner.run({
      provider,
      model,
      system: `${RULES}\n\nBackend blocks:\n${backend.map(describeBlock).join("\n")}`,
      content: [
        `Blocks of the sections:\n${[...sections.values()].map(describeBlock).join("\n")}`,
        `Wireframe:\n${describeWireframe(wireframe)}`,
        `Request:\n${prompt}`,
      ].join("\n\n"),
      toolbox: this.createToolbox(projectId, wireframe),
      maxTurns: MAX_TURNS,
    });
  }
}

function describeWireframe({ language, sections, pages }: Wireframe): string {
  return [
    `language ${language}`,
    ...sections.map(({ id, use, summary }) => `section ${id} (${use}): ${summary}`),
    ...pages.map(({ path, name, sections: ids }) => `page ${path} (${name}): ${ids.join(", ")}`),
  ].join("\n");
}
