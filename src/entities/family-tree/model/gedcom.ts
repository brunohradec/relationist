import type { Family, FamilyTree, Person } from "./schemas";

/** One line of a GEDCOM file, with the lines nested under it. */
type GedcomNode = {
    tag: string;
    xref?: string;
    value: string;
    children: GedcomNode[];
};

/** An error with a message that can be shown to the user. */
export class GedcomError extends Error {}

// A level, an optional ID, a tag and an optional value, such as "0 @I1@ INDI" or "1 NAME John /Smith/".
const LINE_PATTERN = /^(\d+) (?:(@[^@]+@) )?(\w+)(?: (.*))?$/;

export function parseGedcom(text: string): FamilyTree {
    const records = parseNodes(text);

    if (records[0]?.tag !== "HEAD") {
        throw new GedcomError("This is not a GEDCOM file.");
    }

    const people = records
        .filter((record) => record.tag === "INDI")
        .map(toPerson);
    const personIds = new Set(people.map((person) => person.id));

    return {
        people,
        families: records
            .filter((record) => record.tag === "FAM")
            .map((record) => toFamily(record, personIds)),
    };
}

function parseNodes(text: string): GedcomNode[] {
    const records: GedcomNode[] = [];
    // The last node seen on each level. A line's parent is the last node one level above it.
    const lastNodeOnLevel: GedcomNode[] = [];
    const lines = text.replace(/^\uFEFF/, "").split(/\r\n|\r|\n/);

    for (const [index, line] of lines.entries()) {
        const trimmedLine = line.trim();

        if (trimmedLine === "") {
            continue;
        }

        const match = LINE_PATTERN.exec(trimmedLine);

        if (!match) {
            throw new GedcomError(`Line ${index + 1} is not valid GEDCOM.`);
        }

        const [, levelText, xref, tag, value = ""] = match;
        const level = Number(levelText);
        const node: GedcomNode = { tag, xref, value, children: [] };

        if (level === 0) {
            records.push(node);
        } else {
            const parent = lastNodeOnLevel[level - 1];

            if (!parent) {
                throw new GedcomError(`Line ${index + 1} skips a level.`);
            }

            parent.children.push(node);
        }

        lastNodeOnLevel[level] = node;
        lastNodeOnLevel.length = level + 1;
    }

    return records;
}

function toPerson(record: GedcomNode): Person {
    return {
        id: getId(record),
        name: formatName(findValue(record, "NAME")),
        birthDate: findValue(findChild(record, "BIRT"), "DATE"),
        deathDate: findValue(findChild(record, "DEAT"), "DATE"),
    };
}

// A broken file can point to people who are not in it. Those links are left out.
function toFamily(record: GedcomNode, personIds: Set<string>): Family {
    return {
        id: getId(record),
        partnerIds: findValues(record, ["HUSB", "WIFE"]).filter((id) =>
            personIds.has(id),
        ),
        childIds: findValues(record, ["CHIL"]).filter((id) =>
            personIds.has(id),
        ),
    };
}

function getId(record: GedcomNode) {
    if (!record.xref) {
        throw new GedcomError(`An ${record.tag} record has no ID.`);
    }

    return record.xref;
}

function findChild(node: GedcomNode | undefined, tag: string) {
    return node?.children.find((child) => child.tag === tag);
}

function findValue(node: GedcomNode | undefined, tag: string) {
    return findChild(node, tag)?.value || undefined;
}

function findValues(node: GedcomNode, tags: string[]) {
    return node.children
        .filter((child) => tags.includes(child.tag))
        .map((child) => child.value);
}

// GEDCOM marks the surname with slashes, such as "John /Smith/".
function formatName(name: string | undefined) {
    const formatted = name?.replaceAll("/", " ").replace(/\s+/g, " ").trim();

    return formatted || undefined;
}
