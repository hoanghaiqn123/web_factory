/** The React prop that receives an out port: "submit" becomes "onSubmit". */
export function toHandlerName(port: string): string {
  return `on${port.charAt(0).toUpperCase()}${port.slice(1)}`;
}
