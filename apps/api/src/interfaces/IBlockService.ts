export interface IBlockService {
  /** Checks, compiles and stores a new block version. Returns its id. */
  publish(manifest: unknown, source: string): Promise<string>;
}
