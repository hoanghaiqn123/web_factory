/** "/products/:id" matches "/products/12". */
export function matchesPath(pattern: string, path: string): boolean {
  const expected = pattern.split("/");
  const actual = path.split("/");
  if (expected.length !== actual.length) return false;
  return expected.every((part, index) => part === actual[index] || (part.startsWith(":") && !!actual[index]));
}
