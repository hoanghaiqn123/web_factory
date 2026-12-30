import type { IAgentRunner } from "../interfaces/IAgentRunner";
import type { IBlockService } from "../interfaces/IBlockService";
import type { IStyleService } from "../interfaces/IStyleService";
import type { CreateToolbox } from "../interfaces/IToolbox";
import type { IWireframeAgent } from "../interfaces/IWireframeAgent";
import type { AgentResult, DrawWireframeRequest } from "../models/Agent";

const MAX_TURNS = 4;

const RULES = `You plan websites. Call draw_wireframe once with the pages and sections of the site. The user reads and changes the plan before anything is built.

- Use only the blocks and styles listed below. Plan what visitors see: be. blocks that store and load data come later. Pick the style that suits the subject and the mood of the request.
- Plan only sections that the request asks for or has facts for, plus an opening banner. The user can add more. For example, add no questions and answers when the request has none.
- Everything the request wants to collect needs a form, and everything it wants visitors to see needs a section, such as a table for saved messages.
- Use one page unless the request asks for more. Add a menu only to a site with several pages.
- Write every summary and page name in the language the request is written in. A summary has at most 12 words: what the section says, not what it looks like.
- Never invent facts such as an address, opening hours, prices or a phone number. Name in note the ones the user should give you.
- If no block can do a part, leave it out and say so in note. Keep note to one or two short sentences.`;

export class WireframeAgent implements IWireframeAgent {
  constructor(
    private readonly agentRunner: IAgentRunner,
    private readonly blockService: IBlockService,
    private readonly styleService: IStyleService,
    /** The second argument is the request that the wireframe is drawn for. */
    private readonly createToolbox: CreateToolbox<string>,
  ) {}

  async draw({ projectId, provider, model, prompt }: DrawWireframeRequest): Promise<AgentResult> {
    const [blocks, styles] = await Promise.all([this.blockService.list("fe"), this.styleService.list()]);
    const list = (items: { id: string; description: string }[]) => items.map(({ id, description }) => `${id}: ${description}`).join("\n");
    return this.agentRunner.run({
      provider,
      model,
      system: `${RULES}\n\nBlocks:\n${list(blocks)}\n\nStyles:\n${list(styles)}`,
      content: prompt,
      toolbox: this.createToolbox(projectId, prompt),
      maxTurns: MAX_TURNS,
    });
  }
}
