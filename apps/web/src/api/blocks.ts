import { useQuery } from "@tanstack/react-query";
import type { ListBlocksResponseDto } from "@web-factory/api/dtos";
import { request } from "./request";

export function useBlocks() {
  return useQuery({ queryKey: ["blocks"], queryFn: () => request<ListBlocksResponseDto>("/api/blocks"), retry: false });
}
