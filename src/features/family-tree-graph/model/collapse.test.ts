import { describe, expect, it } from "vitest";
import type { FamilyTree } from "@/entities/family-tree";
import { collapseFamilyTree } from "./collapse";

const PEOPLE = [
    "@GRANDFATHER@",
    "@GRANDMOTHER@",
    "@AUNT@",
    "@UNCLE_BY_MARRIAGE@",
    "@COUSIN@",
    "@FATHER@",
    "@MOTHER@",
    "@ME@",
    "@SISTER@",
    "@NIECE@",
    "@SPOUSE@",
    "@FATHER_IN_LAW@",
    "@SON@",
    "@DAUGHTER_IN_LAW@",
    "@GRANDSON@",
];

const familyTree: FamilyTree = {
    people: PEOPLE.map((id) => ({ id })),
    families: [
        {
            id: "@GRANDPARENTS@",
            partnerIds: ["@GRANDFATHER@", "@GRANDMOTHER@"],
            childIds: ["@FATHER@", "@AUNT@"],
        },
        {
            id: "@AUNT_FAMILY@",
            partnerIds: ["@AUNT@", "@UNCLE_BY_MARRIAGE@"],
            childIds: ["@COUSIN@"],
        },
        {
            id: "@PARENTS@",
            partnerIds: ["@FATHER@", "@MOTHER@"],
            childIds: ["@ME@", "@SISTER@"],
        },
        {
            id: "@SISTER_FAMILY@",
            partnerIds: ["@SISTER@"],
            childIds: ["@NIECE@"],
        },
        {
            id: "@SPOUSE_PARENTS@",
            partnerIds: ["@FATHER_IN_LAW@"],
            childIds: ["@SPOUSE@"],
        },
        {
            id: "@MY_FAMILY@",
            partnerIds: ["@ME@", "@SPOUSE@"],
            childIds: ["@SON@"],
        },
        {
            id: "@SON_FAMILY@",
            partnerIds: ["@SON@", "@DAUGHTER_IN_LAW@"],
            childIds: ["@GRANDSON@"],
        },
    ],
};

function getShownIds(focusedPersonId?: string, expandedIds: string[] = []) {
    return collapseFamilyTree(
        familyTree,
        focusedPersonId,
        expandedIds,
    ).familyTree.people.map((person) => person.id);
}

describe("collapseFamilyTree", () => {
    it("shows everyone when no one is centered", () => {
        expect(getShownIds()).toEqual(PEOPLE);
    });

    it("shows the person with their partner and all their descendants with partners", () => {
        expect(getShownIds("@ME@")).toEqual(
            expect.arrayContaining([
                "@ME@",
                "@SPOUSE@",
                "@SON@",
                "@DAUGHTER_IN_LAW@",
                "@GRANDSON@",
            ]),
        );
    });

    it("shows the person's ancestors with their partners", () => {
        expect(getShownIds("@ME@")).toEqual(
            expect.arrayContaining([
                "@FATHER@",
                "@MOTHER@",
                "@GRANDFATHER@",
                "@GRANDMOTHER@",
            ]),
        );
    });

    it("shows the siblings of the person and of each ancestor", () => {
        expect(getShownIds("@ME@")).toEqual(
            expect.arrayContaining(["@SISTER@", "@AUNT@"]),
        );
    });

    it("hides cousins, nieces and nephews, and the families of partners", () => {
        const shownIds = getShownIds("@ME@");

        expect(shownIds).not.toContain("@UNCLE_BY_MARRIAGE@");
        expect(shownIds).not.toContain("@COUSIN@");
        expect(shownIds).not.toContain("@NIECE@");
        expect(shownIds).not.toContain("@FATHER_IN_LAW@");
    });

    it("counts the hidden parents, partners and children of each shown person", () => {
        const { hiddenRelativeCounts } = collapseFamilyTree(
            familyTree,
            "@ME@",
            [],
        );

        expect(hiddenRelativeCounts.get("@AUNT@")).toBe(2);
        expect(hiddenRelativeCounts.get("@SISTER@")).toBe(1);
        expect(hiddenRelativeCounts.get("@SPOUSE@")).toBe(1);
        expect(hiddenRelativeCounts.get("@ME@")).toBe(0);
    });

    it("shows the parents, partners and children of an expanded person", () => {
        const shownIds = getShownIds("@ME@", ["@AUNT@"]);

        expect(shownIds).toEqual(
            expect.arrayContaining(["@UNCLE_BY_MARRIAGE@", "@COUSIN@"]),
        );
    });

    it("shows the relatives of an expanded person who another expanded person shows", () => {
        const inLawsTree: FamilyTree = {
            people: [
                { id: "@ME@" },
                { id: "@SPOUSE@" },
                { id: "@FATHER_IN_LAW@" },
                { id: "@SISTER_IN_LAW@" },
            ],
            families: [
                {
                    id: "@MY_FAMILY@",
                    partnerIds: ["@ME@", "@SPOUSE@"],
                    childIds: [],
                },
                {
                    id: "@SPOUSE_PARENTS@",
                    partnerIds: ["@FATHER_IN_LAW@"],
                    childIds: ["@SPOUSE@", "@SISTER_IN_LAW@"],
                },
            ],
        };

        const { familyTree: collapsedTree } = collapseFamilyTree(
            inLawsTree,
            "@ME@",
            ["@FATHER_IN_LAW@", "@SPOUSE@"],
        );

        expect(collapsedTree.people.map((person) => person.id)).toContain(
            "@SISTER_IN_LAW@",
        );
    });

    it("ignores an expanded person who is hidden", () => {
        expect(getShownIds("@ME@", ["@COUSIN@"])).not.toContain("@COUSIN@");
    });

    it("leaves hidden people out of the shown families", () => {
        const { familyTree: collapsedTree } = collapseFamilyTree(
            familyTree,
            "@ME@",
            [],
        );

        expect(
            collapsedTree.families.find(
                (family) => family.id === "@AUNT_FAMILY@",
            ),
        ).toEqual({
            id: "@AUNT_FAMILY@",
            partnerIds: ["@AUNT@"],
            childIds: [],
        });
    });

    it("leaves out families where no one is shown", () => {
        const { familyTree: collapsedTree } = collapseFamilyTree(
            familyTree,
            "@COUSIN@",
            [],
        );

        expect(collapsedTree.families.map((family) => family.id)).not.toContain(
            "@SISTER_FAMILY@",
        );
    });
});
