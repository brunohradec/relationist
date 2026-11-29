import {
    formatLifespan,
    getBirthYear,
    type Person,
} from "@/entities/family-tree";

export type PersonOption = {
    personId: string;
    label: string;
};

/**
 * Creates one option per person, labeled with their name and lifespan, such as "John Smith (1900–1980)".
 * Two people with the same label also get their ID, so every label points to one person.
 * The youngest people come first, because they are the most likely to look at the tree.
 */
export function createPersonOptions(people: Person[]): PersonOption[] {
    const sortedPeople = people.toSorted(compareYoungestFirst);
    const labels = sortedPeople.map(formatLabel);

    return sortedPeople.map((person, index) => {
        const label = labels[index] ?? "";
        const isShared = labels.indexOf(label) !== labels.lastIndexOf(label);

        return {
            personId: person.id,
            label: isShared ? `${label} ${person.id}` : label,
        };
    });
}

function formatLabel(person: Person) {
    const name = person.name ?? "Unknown name";
    const lifespan = formatLifespan(person);

    return lifespan ? `${name} (${lifespan})` : name;
}

// People born in the same year are sorted by name.
// People without a known birth year come last.
function compareYoungestFirst(a: Person, b: Person) {
    const birthYearA = getBirthYear(a) ?? -Infinity;
    const birthYearB = getBirthYear(b) ?? -Infinity;

    if (birthYearA !== birthYearB) {
        return birthYearB - birthYearA;
    }

    return formatLabel(a).localeCompare(formatLabel(b));
}
