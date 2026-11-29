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

/**
 * The centered person, but only if they are in the loaded file.
 * The remembered person may come from another file.
 */
export function useFocusedPersonId() {
    const familyTree = useFamilyTreeStore((state) => state.familyTree);
    const focusedPersonId = useFocusedPersonStore(
        (state) => state.focusedPersonId,
    );
    const isInTree = familyTree?.people.some(
        (person) => person.id === focusedPersonId,
    );

    return isInTree ? focusedPersonId : undefined;
}
