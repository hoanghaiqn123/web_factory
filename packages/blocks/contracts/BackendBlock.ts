import type { IDatabase } from "./IDatabase";

/**
 * A backend block is a class with one method per in port. A method returns the data for the out ports it triggers.
 * `In` and `Out` map port names to data types.
 */
export type BackendBlock<In, Out> = { [Port in keyof In]: (data: In[Port]) => Promise<Partial<Out>> };

/** What a block receives besides its props. */
export type BlockServices = { db: IDatabase };

/** The default export of a backend block file. */
export type BackendBlockClass = {
  new (props: never, services: BlockServices): object;
  /** SQL that creates the tables this block needs. Must be safe to run more than once. */
  createSchema?(props: never): string[];
};
