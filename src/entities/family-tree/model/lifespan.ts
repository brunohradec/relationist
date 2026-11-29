import type { Person } from "./schemas";

/** Shows when a person lived as years, such as "1900–1980", "b. 1900" or "d. 1980". */
export function formatLifespan({ birthDate, deathDate }: Person) {
    const birthYear = getYear(birthDate);
    const deathYear = getYear(deathDate);

    if (birthYear && deathYear) {
        return `${birthYear}–${deathYear}`;
    }

    if (birthYear) {
        return `b. ${birthYear}`;
    }

    if (deathYear) {
        return `d. ${deathYear}`;
    }

    return undefined;
}

/** Finds the year a person was born, if the file has it. */
export function getBirthYear({ birthDate }: Person) {
    const year = getYear(birthDate);

    return year ? Number(year) : undefined;
}

// GEDCOM dates come in many forms, such as "12 MAR 1900", "ABT 1900" or "BET 1900 AND 1910".
// The first year in the date is close enough for the tree.
function getYear(date: string | undefined) {
    return date?.match(/\d{4}/)?.[0];
}
