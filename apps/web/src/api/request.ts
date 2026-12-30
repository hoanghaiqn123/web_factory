import type { ErrorResponseDto } from "@web-factory/api/dtos";

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init);
  if (!response.ok) {
    // The body is not JSON when the API server itself is down.
    const body = (await response.json().catch(() => undefined)) as ErrorResponseDto | undefined;
    throw new Error(body?.error.message ?? "Không kết nối được tới máy chủ API.");
  }
  return (await response.json()) as T;
}

export function send<T>(method: "POST" | "PUT", path: string, body: unknown): Promise<T> {
  return request(path, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}
