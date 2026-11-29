import { keepPreviousData, skipToken, useQuery } from "@tanstack/react-query";
import type { FamilyTree } from "@/entities/family-tree";
import { collapseFamilyTree } from "../model/collapse";
import { layoutFamilyTree } from "../model/layout";

export const familyTreeLayoutKeys = {
    all: ["family-tree-layout"] as const,
    detail: (
        familyTree: FamilyTree | undefined,
        focusedPersonId: string | undefined,
        expandedIds: string[],
    ) =>
        [
            ...familyTreeLayoutKeys.all,
            familyTree,
            focusedPersonId,
            expandedIds,
        ] as const,
};

// ELK lays out the graph asynchronously, so the layout is loaded like any other async data.
export function useFamilyTreeLayout(
    familyTree: FamilyTree | undefined,
    focusedPersonId: string | undefined,
    expandedIds: string[],
) {
    return useQuery({
        queryKey: familyTreeLayoutKeys.detail(
            familyTree,
            focusedPersonId,
            expandedIds,
        ),
        queryFn: familyTree
            ? () =>
                  layoutFamilyTree(
                      collapseFamilyTree(
                          familyTree,
                          focusedPersonId,
                          expandedIds,
                      ),
                  )
            : skipToken,
        // The layout depends only on the key, so it never goes out of date.
        staleTime: Infinity,
        // The old tree stays on screen while the tree is arranged again after a change.
        placeholderData: keepPreviousData,
    });
}
