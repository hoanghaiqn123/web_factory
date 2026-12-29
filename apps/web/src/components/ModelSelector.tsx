import { Selector } from "@astryxdesign/core/Selector";
import type { ListModelsResponseDto } from "@web-factory/api/dtos";
import { listChoices, toOptionValue } from "../lib/model-choice";
import type { ModelChoice } from "../lib/model-choice";

type ModelSelectorProps = {
  providers: ListModelsResponseDto["providers"];
  choice: ModelChoice;
  onChange: (choice: ModelChoice) => void;
};

export function ModelSelector({ providers, choice, onChange }: ModelSelectorProps) {
  const options = providers
    .filter(({ models }) => models.length > 0)
    .map(({ id, name, models }) => ({
      type: "section" as const,
      title: name,
      options: models.map((model) => ({ value: toOptionValue({ provider: id, model: model.id }), label: model.name })),
    }));

  const handleChange = (value: string) => {
    const next = listChoices(providers).find((item) => toOptionValue(item) === value);
    if (next) onChange(next);
  };

  return (
    <Selector
      label="Model AI"
      options={options}
      value={toOptionValue(choice)}
      onChange={handleChange}
      hasSearch
      searchPlaceholder="Tìm model"
      emptySearchText="Không có model phù hợp"
    />
  );
}
