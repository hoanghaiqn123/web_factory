import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ModelChoice } from "../lib/model-choice";

type ModelChoiceState = {
  choice: ModelChoice | null;
  setChoice: (choice: ModelChoice) => void;
};

export const useModelChoice = create<ModelChoiceState>()(
  persist((set) => ({ choice: null, setChoice: (choice) => set({ choice }) }), { name: "web-factory:model" }),
);
