type Messages = Record<string, Record<string, string>>;

/** Loads the Astryx texts of a language. English is built in, and also replaces a language Astryx does not have. */
export async function loadMessages(
  language: string,
  load: (language: string) => Promise<{ default: Record<string, string> }>,
): Promise<Messages> {
  if (language === "en") return {};
  try {
    return { [language]: (await load(language)).default };
  } catch {
    return {};
  }
}
