import {
    formatLifespan,
    formatName,
    getBirthYear,
    type Person,
} from "@/entities/family-tree";

export type PersonOption = {
    personId: string;
    label: string;
};

type LabeledPerson = {
    person: Person;
    label: string;
};

/**
 * Creates one option per person, labeled with their name and lifespan, such as "John Smith (1900–1980)".
 * Two people with the same label also get their ID, so every label points to one person.
 * The youngest people come first, because they are the most likely to look at the tree.
 */
export function createPersonOptions(people: Person[]): PersonOption[] {
    const labeledPeople = people
        .map((person) => ({ person, label: formatLabel(person) }))
        .toSorted(compareYoungestFirst);
    const labelCounts = new Map<string, number>();

    for (const { label } of labeledPeople) {
        labelCounts.set(label, (labelCounts.get(label) ?? 0) + 1);
    }

    return labeledPeople.map(({ person, label }) => ({
        personId: person.id,
        label: labelCounts.get(label) === 1 ? label : `${label} ${person.id}`,
    }));
}

function formatLabel(person: Person) {
    const name = formatName(person);
    const lifespan = formatLifespan(person);

    return lifespan ? `${name} (${lifespan})` : name;
}

// People born in the same year are sorted by name.
// People without a known birth year come last.
function compareYoungestFirst(a: LabeledPerson, b: LabeledPerson) {
    const birthYearA = getBirthYear(a.person) ?? -Infinity;
    const birthYearB = getBirthYear(b.person) ?? -Infinity;

    if (birthYearA !== birthYearB) {
        return birthYearB - birthYearA;
    }

    return a.label.localeCompare(b.label);
}
