import type { Family, Person } from "@/entities/family-tree";

/**
 * Groups people who are partners, so the layout can keep them side by side.
 * Someone with more than one partner ends up between them.
 * People without a partner get a group of their own.
 */
export function groupPartners(people: Person[], families: Family[]) {
    const partnersOf = new Map<string, string[]>();

    for (const [first, second] of families.map((family) => family.partnerIds)) {
        if (first && second) {
            partnersOf.set(first, [...(partnersOf.get(first) ?? []), second]);
            partnersOf.set(second, [...(partnersOf.get(second) ?? []), first]);
        }
    }

    const grouped = new Set<string>();
    const groups: string[][] = [];

    for (const person of people) {
        if (grouped.has(person.id)) {
            continue;
        }

        // Starting from someone at the end of a chain of partners
        // keeps every couple next to each other.
        const members = walkPartners(person.id, partnersOf);
        const start =
            members.find((id) => (partnersOf.get(id)?.length ?? 0) <= 1) ??
            person.id;
        const group = walkPartners(start, partnersOf);

        group.forEach((id) => grouped.add(id));
        groups.push(group);
    }

    return groups;
}

/** Lists a person, their partners, their partners' partners, and so on. */
function walkPartners(
    id: string,
    partnersOf: Map<string, string[]>,
    visited: string[] = [],
) {
    visited.push(id);

    for (const partnerId of partnersOf.get(id) ?? []) {
        if (!visited.includes(partnerId)) {
            walkPartners(partnerId, partnersOf, visited);
        }
    }

    return visited;
}
