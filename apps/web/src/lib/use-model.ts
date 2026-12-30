import { useAiModels } from "../api/ai";
import { useModelChoice } from "../stores/model-choice";
import { listChoices, resolveChoice } from "./model-choice";

/** The model to use now: the saved one while it is available, otherwise the first. */
export function useModel() {
  const { data, isPending } = useAiModels();
  const { choice } = useModelChoice();
  return { isPending, choice: data && resolveChoice(choice, listChoices(data.providers)) };
}
