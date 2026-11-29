import type { Family, Person } from "@/entities/family-tree";
import { findRelatives, walk } from "./relatives";

/**
 * Groups people who are partners, so the layout can keep them side by side.
 * Someone with more than one partner ends up between them.
 * People without a partner get a group of their own.
 */
export function groupPartners(people: Person[], families: Family[]) {
    const { partnersOf } = findRelatives(families);
    const grouped = new Set<string>();
    const groups: string[][] = [];

    for (const person of people) {
        if (grouped.has(person.id)) {
            continue;
        }

        // Starting from someone at the end of a chain of partners
        // keeps every couple next to each other.
        const members = [...walk(person.id, partnersOf)];
        const start =
            members.find((id) => (partnersOf.get(id)?.length ?? 0) <= 1) ??
            person.id;
        const group = [...walk(start, partnersOf)];

        group.forEach((id) => grouped.add(id));
        groups.push(group);
    }

    return groups;
}
