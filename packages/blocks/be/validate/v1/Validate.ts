import type { BackendBlock } from "@web-factory/blocks/contracts";

type Data = Record<string, unknown>;
type Props = { required: string[]; emails: string[] };
type In = { input: Data };
type Out = { valid: Data; invalid: { ok: boolean } };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default class Validate implements BackendBlock<In, Out> {
  constructor(private readonly props: Props) {}

  async input(data: Data): Promise<Partial<Out>> {
    const { required, emails } = this.props;
    const isValid = required.every((name) => isFilled(data[name])) && emails.every((name) => isEmail(data[name]));
    return isValid ? { valid: data } : { invalid: { ok: false } };
  }
}

function isFilled(value: unknown): boolean {
  return typeof value === "string" ? value.trim() !== "" : value !== undefined && value !== null;
}

/** An empty address is fine here. List the field in `required` to refuse it. */
function isEmail(value: unknown): boolean {
  return !isFilled(value) || (typeof value === "string" && EMAIL.test(value));
}
