import { create } from "zustand";

export type ExplorerFilters = {
  theme: string;
  expert: string;
  tone: string;
  keyword: string;
  q: string;
};

type ExplorerStore = ExplorerFilters & {
  selectedQuoteId: number | null;
  setFilter: <K extends keyof ExplorerFilters>(key: K, value: ExplorerFilters[K]) => void;
  clearFilters: () => void;
  setSelectedQuoteId: (id: number | null) => void;
};

export const useExplorerStore = create<ExplorerStore>((set) => ({
  theme: "",
  expert: "",
  tone: "",
  keyword: "",
  q: "",
  selectedQuoteId: null,
  setFilter: (key, value) => set({ [key]: value } as Partial<ExplorerStore>),
  clearFilters: () => set({ theme: "", expert: "", tone: "", keyword: "", q: "" }),
  setSelectedQuoteId: (id) => set({ selectedQuoteId: id }),
}));
