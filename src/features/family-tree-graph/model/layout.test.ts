import { describe, expect, it } from "vitest";
import type { FamilyTree } from "@/entities/family-tree";
import { layoutFamilyTree } from "./layout";

const familyTree: FamilyTree = {
    people: [
        { id: "@FATHER@", name: "John Smith" },
        { id: "@MOTHER@", name: "Mary Jones" },
        { id: "@CHILD@", name: "Ana Smith" },
    ],
    families: [
        {
            id: "@F1@",
            partnerIds: ["@FATHER@", "@MOTHER@"],
            childIds: ["@CHILD@"],
        },
    ],
};

describe("layoutFamilyTree", () => {
    it("creates a node for every person and every family", async () => {
        const layout = await layoutFamilyTree(familyTree);

        expect(layout.nodes.map((node) => node.id)).toEqual([
            "@FATHER@",
            "@MOTHER@",
            "@CHILD@",
            "@F1@",
        ]);
    });

    it("connects the partners to their family and the family to its children", async () => {
        const layout = await layoutFamilyTree(familyTree);

        expect(layout.edges.map((edge) => [edge.source, edge.target])).toEqual([
            ["@FATHER@", "@F1@"],
            ["@MOTHER@", "@F1@"],
            ["@F1@", "@CHILD@"],
        ]);
    });

    it("places parents above their family and the family above the children", async () => {
        const layout = await layoutFamilyTree(familyTree);

        const yOf = (id: string) =>
            layout.nodes.find((node) => node.id === id)?.position.y ?? NaN;

        expect(yOf("@FATHER@")).toBeLessThan(yOf("@F1@"));
        expect(yOf("@F1@")).toBeLessThan(yOf("@CHILD@"));
    });

    it("leaves out links to people who are missing from the file", async () => {
        const brokenTree: FamilyTree = {
            people: [{ id: "@CHILD@", name: "Ana Smith" }],
            families: [
                {
                    id: "@F1@",
                    partnerIds: ["@MISSING@"],
                    childIds: ["@CHILD@"],
                },
            ],
        };

        const layout = await layoutFamilyTree(brokenTree);

        expect(layout.edges.map((edge) => [edge.source, edge.target])).toEqual([
            ["@F1@", "@CHILD@"],
        ]);
    });
});
