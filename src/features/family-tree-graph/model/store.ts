import { create } from "zustand";
import {
    useFamilyTreeStore,
    useFocusedPersonStore,
} from "@/entities/family-tree";

type ExpandedPeopleState = {
    expandedIds: string[];
    // The view keeps this person in place when the tree is arranged again.
    lastToggledId: string | undefined;
    toggleExpanded: (personId: string) => void;
};

export const useExpandedPeopleStore = create<ExpandedPeopleState>()((set) => ({
    expandedIds: [],
    lastToggledId: undefined,
    toggleExpanded: (personId) =>
        set(({ expandedIds }) => ({
            expandedIds: expandedIds.includes(personId)
                ? expandedIds.filter((id) => id !== personId)
                : [...expandedIds, personId],
            lastToggledId: personId,
        })),
}));

function collapseEveryone() {
    useExpandedPeopleStore.setState({
        expandedIds: [],
        lastToggledId: undefined,
    });
}

// A new file, or a new person to center on, starts collapsed again.
useFamilyTreeStore.subscribe(collapseEveryone);
useFocusedPersonStore.subscribe((state, previousState) => {
    if (state.focusedPersonId !== previousState.focusedPersonId) {
        collapseEveryone();
    }
});
