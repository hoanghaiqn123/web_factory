export type RecordedRequest = { url: string; headers: Headers; body: unknown };

/** A `fetch` that always gives the same answer and records what was sent. */
export function createFakeFetch(status: number, body: unknown, contentType = "application/json") {
  const requests: RecordedRequest[] = [];
  const fakeFetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = input instanceof Request ? input.url : String(input);
    const rawBody = init?.body;
    requests.push({
      url,
      headers: new Headers(init?.headers),
      body: typeof rawBody === "string" ? (JSON.parse(rawBody) as unknown) : undefined,
    });
    return new Response(typeof body === "string" ? body : JSON.stringify(body), {
      status,
      headers: { "content-type": contentType },
    });
  };
  return { fakeFetch, requests };
}
