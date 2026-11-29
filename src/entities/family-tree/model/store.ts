import { create } from "zustand";
import type { FamilyTree } from "./schemas";

type FamilyTreeState = {
    familyTree: FamilyTree | undefined;
    setFamilyTree: (familyTree: FamilyTree) => void;
};

export const useFamilyTreeStore = create<FamilyTreeState>()((set) => ({
    familyTree: undefined,
    setFamilyTree: (familyTree) => set({ familyTree }),
}));
