import type { FamilyTree } from "@/entities/family-tree";

type Relatives = {
    parentsOf: Map<string, string[]>;
    partnersOf: Map<string, string[]>;
    childrenOf: Map<string, string[]>;
};

export type CollapsedFamilyTree = {
    familyTree: FamilyTree;
    /** How many parents, partners and children of each shown person are hidden. */
    hiddenRelativeCounts: Map<string, number>;
};

/**
 * Hides the parts of the tree that are far from the centered person.
 * It shows the person with their partners and descendants,
 * their ancestors with partners, and the siblings of the person and of each ancestor.
 * An expanded person also shows all of their parents, partners and children.
 * Without a centered person, everyone is shown.
 */
export function collapseFamilyTree(
    familyTree: FamilyTree,
    focusedPersonId: string | undefined,
    expandedIds: string[],
): CollapsedFamilyTree {
    const relatives = findRelatives(familyTree);
    const isFocusedPersonInTree = familyTree.people.some(
        (person) => person.id === focusedPersonId,
    );

    if (!focusedPersonId || !isFocusedPersonInTree) {
        return { familyTree, hiddenRelativeCounts: new Map() };
    }

    const shownIds = findCloseFamily(focusedPersonId, relatives);
    showExpandedRelatives(shownIds, expandedIds, relatives);

    const hiddenRelativeCounts = new Map<string, number>();
    for (const id of shownIds) {
        const hiddenCount = getAllRelatives(id, relatives).filter(
            (relativeId) => !shownIds.has(relativeId),
        ).length;
        hiddenRelativeCounts.set(id, hiddenCount);
    }

    return {
        familyTree: {
            people: familyTree.people.filter((person) =>
                shownIds.has(person.id),
            ),
            // The layout fails on a link to a person who is not shown.
            families: familyTree.families
                .map((family) => ({
                    ...family,
                    partnerIds: family.partnerIds.filter((id) =>
                        shownIds.has(id),
                    ),
                    childIds: family.childIds.filter((id) => shownIds.has(id)),
                }))
                .filter(
                    (family) =>
                        family.partnerIds.length + family.childIds.length > 0,
                ),
        },
        hiddenRelativeCounts,
    };
}

function findRelatives({ families }: FamilyTree): Relatives {
    const relatives: Relatives = {
        parentsOf: new Map(),
        partnersOf: new Map(),
        childrenOf: new Map(),
    };

    for (const { partnerIds, childIds } of families) {
        for (const partnerId of partnerIds) {
            addAll(
                relatives.partnersOf,
                partnerId,
                partnerIds.filter((id) => id !== partnerId),
            );
            addAll(relatives.childrenOf, partnerId, childIds);
        }
        for (const childId of childIds) {
            addAll(relatives.parentsOf, childId, partnerIds);
        }
    }

    return relatives;
}

function addAll(map: Map<string, string[]>, key: string, values: string[]) {
    map.set(key, [...(map.get(key) ?? []), ...values]);
}

function findCloseFamily(personId: string, relatives: Relatives) {
    const { parentsOf, partnersOf, childrenOf } = relatives;
    const shownIds = new Set<string>();

    // The person counts as their own ancestor here, so their siblings are shown too.
    for (const ancestorId of walk(personId, parentsOf)) {
        shownIds.add(ancestorId);
        addEach(shownIds, partnersOf.get(ancestorId));
        for (const parentId of parentsOf.get(ancestorId) ?? []) {
            addEach(shownIds, childrenOf.get(parentId));
        }
    }

    for (const descendantId of walk(personId, childrenOf)) {
        shownIds.add(descendantId);
        addEach(shownIds, partnersOf.get(descendantId));
    }

    return shownIds;
}

/** Lists a person and everyone reached by following the links again and again. */
function walk(personId: string, links: Map<string, string[]>) {
    const reached = new Set<string>();
    const queue = [personId];

    for (const id of queue) {
        if (!reached.has(id)) {
            reached.add(id);
            queue.push(...(links.get(id) ?? []));
        }
    }

    return reached;
}

function addEach(set: Set<string>, values: string[] = []) {
    for (const value of values) {
        set.add(value);
    }
}

// An expanded person can show another expanded person, who then shows their relatives too.
// So it repeats until nothing new is shown.
function showExpandedRelatives(
    shownIds: Set<string>,
    expandedIds: string[],
    relatives: Relatives,
) {
    let previousSize = 0;

    while (shownIds.size !== previousSize) {
        previousSize = shownIds.size;
        for (const id of expandedIds) {
            if (shownIds.has(id)) {
                addEach(shownIds, getAllRelatives(id, relatives));
            }
        }
    }
}

function getAllRelatives(personId: string, relatives: Relatives) {
    return [
        ...new Set([
            ...(relatives.parentsOf.get(personId) ?? []),
            ...(relatives.partnersOf.get(personId) ?? []),
            ...(relatives.childrenOf.get(personId) ?? []),
        ]),
    ];
}
