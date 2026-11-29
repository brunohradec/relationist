import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { FamilyTree } from "./schemas";

type FamilyTreeState = {
    familyTree: FamilyTree | undefined;
    setFamilyTree: (familyTree: FamilyTree) => void;
};

export const useFamilyTreeStore = create<FamilyTreeState>()((set) => ({
    familyTree: undefined,
    setFamilyTree: (familyTree) => set({ familyTree }),
}));

type FocusedPersonState = {
    focusedPersonId: string | undefined;
    setFocusedPersonId: (focusedPersonId: string) => void;
};

/**
 * Remembers the person the tree is centered on, even after the page is closed.
 * When the same file is loaded again, the tree centers on them again.
 */
export const useFocusedPersonStore = create<FocusedPersonState>()(
    persist(
        (set) => ({
            focusedPersonId: undefined,
            setFocusedPersonId: (focusedPersonId) => set({ focusedPersonId }),
        }),
        { name: "relationist-focused-person" },
    ),
);
