import importMap from "../web/dist/import-map.json";
import type { Rule } from "@stylexjs/babel-plugin";
import { buildPageCss, compileBlock } from "./compile-block";

type Env = { DB: D1Database };

const ALLOWED = new Set(Object.keys(importMap.imports));
const FILE_PATTERN = /^\/blocks\/([a-z.0-9@-]+)\.js$/;

async function saveBlock(request: Request, env: Env): Promise<Response> {
  const { id, source } = (await request.json()) as { id: string; source: string };
  try {
    const { js, rules } = await compileBlock(id, source, ALLOWED);
    await env.DB.prepare("INSERT INTO blocks (id, source, js, css_rules) VALUES (?, ?, ?, ?)").bind(id, source, js, JSON.stringify(rules)).run();
    return Response.json({ id, js: js.length, rules: rules.length }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : String(error) }, { status: 400 });
  }
}

async function pageCss(ids: string[], env: Env): Promise<Response> {
  const slots = ids.map(() => "?").join(", ");
  const { results } = await env.DB.prepare(`SELECT css_rules FROM blocks WHERE id IN (${slots})`)
    .bind(...ids)
    .all<{ css_rules: string }>();
  const css = buildPageCss(results.flatMap((row) => JSON.parse(row.css_rules) as Rule[]));
  return new Response(css, { headers: { "content-type": "text/css" } });
}

export default {
  async fetch(request, env) {
    const { pathname, searchParams } = new URL(request.url);
    if (request.method === "POST" && pathname === "/blocks") return saveBlock(request, env);
    if (pathname === "/page.css") return pageCss(searchParams.getAll("block"), env);

    const [, id] = FILE_PATTERN.exec(pathname) ?? [];
    if (!id) return new Response("Not found", { status: 404 });
    const row = await env.DB.prepare("SELECT js FROM blocks WHERE id = ?").bind(id).first<{ js: string }>();
    if (!row) return new Response("Not found", { status: 404 });
    return new Response(row.js, { headers: { "content-type": "text/javascript" } });
  },
} satisfies ExportedHandler<Env>;
