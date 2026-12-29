/** Gives `exports` from "cloudflare:workers" the types of the classes that index.ts exports. */
declare namespace Cloudflare {
  interface GlobalProps {
    mainModule: typeof import("./index");
  }
}
