import { keepPreviousData, skipToken, useQuery } from "@tanstack/react-query";
import type { FamilyTree } from "@/entities/family-tree";
import { layoutFamilyTree } from "../model/layout";

export const familyTreeLayoutKeys = {
    all: ["family-tree-layout"] as const,
    detail: (familyTree: FamilyTree | undefined) =>
        [...familyTreeLayoutKeys.all, familyTree] as const,
};

// ELK lays out the graph asynchronously, so the layout is loaded like any other async data.
export function useFamilyTreeLayout(familyTree: FamilyTree | undefined) {
    return useQuery({
        queryKey: familyTreeLayoutKeys.detail(familyTree),
        queryFn: familyTree ? () => layoutFamilyTree(familyTree) : skipToken,
        // The layout depends only on the tree, so it never goes out of date.
        staleTime: Infinity,
        // The old tree stays on screen while the tree is arranged again after a change.
        placeholderData: keepPreviousData,
    });
}
