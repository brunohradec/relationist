import { describe, expect, it } from "vitest";
import type { FamilyTree } from "@/entities/family-tree";
import { layoutFamilyTree } from "./layout";

type FamilyTreeLayout = Awaited<ReturnType<typeof layoutFamilyTree>>;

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

const siblingsTree: FamilyTree = {
    people: [
        { id: "@FATHER@" },
        { id: "@MOTHER@" },
        { id: "@FIRST_CHILD@" },
        { id: "@SECOND_CHILD@" },
    ],
    families: [
        {
            id: "@F1@",
            partnerIds: ["@FATHER@", "@MOTHER@"],
            childIds: ["@FIRST_CHILD@", "@SECOND_CHILD@"],
        },
    ],
};

/** Finds the edges and the middle of a person's box on the canvas. */
function getBox(layout: FamilyTreeLayout, id: string) {
    const node = layout.nodes.find((node) => node.id === id);

    if (!node) {
        throw new Error(`There is no node for ${id}.`);
    }

    const { position, width = 0, height = 0 } = node;

    return {
        left: position.x,
        right: position.x + width,
        top: position.y,
        bottom: position.y + height,
        centerX: position.x + width / 2,
        centerY: position.y + height / 2,
    };
}

function getPoints(layout: FamilyTreeLayout, edgeId: string) {
    const edge = layout.edges.find((edge) => edge.id === edgeId);

    if (!edge?.data) {
        throw new Error(`There is no edge ${edgeId}.`);
    }

    return edge.data.points;
}

function getKinds(layout: FamilyTreeLayout) {
    return Object.fromEntries(
        layout.edges.map((edge) => [edge.id, edge.data?.kind]),
    );
}

describe("layoutFamilyTree", () => {
    it("creates a node for every person", async () => {
        const layout = await layoutFamilyTree({
            familyTree,
            hiddenRelativeCounts: new Map(),
        });

        expect(layout.nodes.map((node) => node.id)).toEqual([
            "@FATHER@",
            "@MOTHER@",
            "@CHILD@",
        ]);
    });

    it("gives each person's node the number of their hidden relatives", async () => {
        const hiddenRelativeCounts = new Map([["@FATHER@", 2]]);

        const layout = await layoutFamilyTree({
            familyTree,
            hiddenRelativeCounts,
        });

        const counts = layout.nodes.map((node) => [
            node.id,
            node.data.hiddenRelativeCount,
        ]);
        expect(counts).toEqual([
            ["@FATHER@", 2],
            ["@MOTHER@", 0],
            ["@CHILD@", 0],
        ]);
    });

    it("places partners side by side on the same row", async () => {
        const layout = await layoutFamilyTree({
            familyTree,
            hiddenRelativeCounts: new Map(),
        });

        const father = getBox(layout, "@FATHER@");
        const mother = getBox(layout, "@MOTHER@");

        expect(mother.top).toBe(father.top);
        expect(mother.left).toBeGreaterThan(father.right);
    });

    it("places a person with two partners between them", async () => {
        const remarriedTree: FamilyTree = {
            people: [
                { id: "@FIRST_WIFE@" },
                { id: "@HUSBAND@" },
                { id: "@SECOND_WIFE@" },
            ],
            families: [
                {
                    id: "@F1@",
                    partnerIds: ["@HUSBAND@", "@FIRST_WIFE@"],
                    childIds: [],
                },
                {
                    id: "@F2@",
                    partnerIds: ["@HUSBAND@", "@SECOND_WIFE@"],
                    childIds: [],
                },
            ],
        };

        const layout = await layoutFamilyTree({
            familyTree: remarriedTree,
            hiddenRelativeCounts: new Map(),
        });

        const husband = getBox(layout, "@HUSBAND@");
        const [leftWife, rightWife] = [
            getBox(layout, "@FIRST_WIFE@"),
            getBox(layout, "@SECOND_WIFE@"),
        ].sort((a, b) => a.left - b.left);

        expect(husband.left).toBeGreaterThan(leftWife?.right ?? NaN);
        expect(husband.right).toBeLessThan(rightWife?.left ?? NaN);
    });

    it("places children below their parents", async () => {
        const layout = await layoutFamilyTree({
            familyTree,
            hiddenRelativeCounts: new Map(),
        });

        expect(getBox(layout, "@CHILD@").top).toBeGreaterThan(
            getBox(layout, "@FATHER@").bottom,
        );
    });

    it("draws a line between the partners", async () => {
        const layout = await layoutFamilyTree({
            familyTree,
            hiddenRelativeCounts: new Map(),
        });

        const father = getBox(layout, "@FATHER@");
        const mother = getBox(layout, "@MOTHER@");

        expect(getPoints(layout, "@F1@:partners")).toEqual([
            { x: father.right, y: father.centerY },
            { x: mother.left, y: mother.centerY },
        ]);
    });

    it("draws the line to a child from the middle of the partner line to the top of the child", async () => {
        const layout = await layoutFamilyTree({
            familyTree,
            hiddenRelativeCounts: new Map(),
        });

        const father = getBox(layout, "@FATHER@");
        const mother = getBox(layout, "@MOTHER@");
        const child = getBox(layout, "@CHILD@");
        const points = getPoints(layout, "@F1@->@CHILD@");

        expect(points.at(0)).toEqual({
            x: (father.right + mother.left) / 2,
            y: father.centerY,
        });
        expect(points.at(-1)).toEqual({ x: child.centerX, y: child.top });
    });

    it("draws every line with only horizontal and vertical segments", async () => {
        const layout = await layoutFamilyTree({
            familyTree,
            hiddenRelativeCounts: new Map(),
        });

        for (const edge of layout.edges) {
            const points = getPoints(layout, edge.id);
            expect(points.length).toBeGreaterThanOrEqual(2);

            for (let index = 1; index < points.length; index++) {
                const from = points[index - 1];
                const to = points[index];
                const isStraight = from?.x === to?.x || from?.y === to?.y;
                expect(isStraight).toBe(true);
            }
        }
    });

    it("marks the partner line and the line to an only child", async () => {
        const layout = await layoutFamilyTree({
            familyTree,
            hiddenRelativeCounts: new Map(),
        });

        expect(getKinds(layout)).toEqual({
            "@F1@:partners": "partners",
            "@F1@->@CHILD@": "children",
        });
    });

    it("draws the bar that joins siblings as its own line", async () => {
        const layout = await layoutFamilyTree({
            familyTree: siblingsTree,
            hiddenRelativeCounts: new Map(),
        });

        const siblingLines = layout.edges.filter(
            (edge) => edge.data?.kind === "siblings",
        );
        expect(siblingLines.length).toBeGreaterThan(0);
        for (const line of siblingLines) {
            const heights = getPoints(layout, line.id).map(({ y }) => y);
            expect(new Set(heights).size).toBe(1);
        }
    });

    it("draws the lines from the parents to the bar and from the bar to each child", async () => {
        const layout = await layoutFamilyTree({
            familyTree: siblingsTree,
            hiddenRelativeCounts: new Map(),
        });

        for (const childId of ["@FIRST_CHILD@", "@SECOND_CHILD@"]) {
            const child = getBox(layout, childId);
            const linesToChild = layout.edges.filter(
                (edge) =>
                    edge.target === childId && edge.data?.kind === "children",
            );
            const ends = linesToChild.map((line) =>
                getPoints(layout, line.id).at(-1),
            );
            expect(ends).toContainEqual({ x: child.centerX, y: child.top });
        }
    });

    it("draws the line to the child of a single parent from the bottom of the parent's box", async () => {
        const singleParentTree: FamilyTree = {
            people: [{ id: "@MOTHER@" }, { id: "@CHILD@" }],
            families: [
                {
                    id: "@F1@",
                    partnerIds: ["@MOTHER@"],
                    childIds: ["@CHILD@"],
                },
            ],
        };

        const layout = await layoutFamilyTree({
            familyTree: singleParentTree,
            hiddenRelativeCounts: new Map(),
        });

        const mother = getBox(layout, "@MOTHER@");
        expect(layout.edges.map((edge) => edge.id)).toEqual(["@F1@->@CHILD@"]);
        expect(getPoints(layout, "@F1@->@CHILD@").at(0)).toEqual({
            x: mother.centerX,
            y: mother.bottom,
        });
    });
});
