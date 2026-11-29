import type { Person } from "./schemas";

export function formatName(person: Person) {
    return person.name ?? "Unknown name";
}
