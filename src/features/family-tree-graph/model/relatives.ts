import type { Family } from "@/entities/family-tree";

export type Relatives = {
    parentsOf: Map<string, string[]>;
    partnersOf: Map<string, string[]>;
    childrenOf: Map<string, string[]>;
};

export function findRelatives(families: Family[]): Relatives {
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

/** Lists a person and everyone reached by following the links again and again. */
export function walk(personId: string, links: Map<string, string[]>) {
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
