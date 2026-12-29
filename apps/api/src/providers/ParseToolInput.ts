/** Models sometimes write broken JSON. The text is kept, so the tool answers with an error the model can fix. */
export function parseToolInput(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}
