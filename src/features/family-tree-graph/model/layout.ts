import type { Edge, Node } from "@xyflow/react";
import ELK from "elkjs/lib/elk.bundled.js";
import type { FamilyTree, Person } from "@/entities/family-tree";

export const PERSON_NODE_WIDTH = 180;
export const PERSON_NODE_HEIGHT = 60;
export const FAMILY_NODE_SIZE = 8;

export type PersonNodeType = Node<{ person: Person }, "person">;
export type FamilyNodeType = Node<Record<string, never>, "family">;

export type FamilyTreeLayout = {
    nodes: (PersonNodeType | FamilyNodeType)[];
    edges: Edge[];
};

const elk = new ELK();

const LAYOUT_OPTIONS = {
    "elk.algorithm": "layered",
    "elk.direction": "DOWN",
};

/**
 * Places every person and family on the canvas.
 * Each family is a small node between the partners and their children.
 * This turns the tree into a graph that ELK can arrange in levels.
 */
export async function layoutFamilyTree(
    familyTree: FamilyTree,
): Promise<FamilyTreeLayout> {
    const { people, families } = familyTree;
    const edges = createEdges(familyTree);

    const graph = await elk.layout({
        id: "root",
        layoutOptions: LAYOUT_OPTIONS,
        children: [
            ...people.map((person) => ({
                id: person.id,
                width: PERSON_NODE_WIDTH,
                height: PERSON_NODE_HEIGHT,
            })),
            ...families.map((family) => ({
                id: family.id,
                width: FAMILY_NODE_SIZE,
                height: FAMILY_NODE_SIZE,
            })),
        ],
        edges: edges.map((edge) => ({
            id: edge.id,
            sources: [edge.source],
            targets: [edge.target],
        })),
    });

    const positions = new Map(
        graph.children?.map((node) => [
            node.id,
            { x: node.x ?? 0, y: node.y ?? 0 },
        ]),
    );

    function getPosition(id: string) {
        return positions.get(id) ?? { x: 0, y: 0 };
    }

    return {
        nodes: [
            ...people.map((person): PersonNodeType => ({
                id: person.id,
                type: "person",
                position: getPosition(person.id),
                width: PERSON_NODE_WIDTH,
                height: PERSON_NODE_HEIGHT,
                data: { person },
            })),
            ...families.map((family): FamilyNodeType => ({
                id: family.id,
                type: "family",
                position: getPosition(family.id),
                width: FAMILY_NODE_SIZE,
                height: FAMILY_NODE_SIZE,
                data: {},
            })),
        ],
        edges,
    };
}

function createEdges({ people, families }: FamilyTree): Edge[] {
    // A broken file can point to people who are not in it.
    // ELK fails on an edge to a missing node, so those links are left out.
    const personIds = new Set(people.map((person) => person.id));

    return families.flatMap((family) => {
        const partnerIds = family.partnerIds.filter((id) => personIds.has(id));
        const childIds = family.childIds.filter((id) => personIds.has(id));

        return [
            ...partnerIds.map((partnerId) => createEdge(partnerId, family.id)),
            ...childIds.map((childId) => createEdge(family.id, childId)),
        ];
    });
}

function createEdge(source: string, target: string): Edge {
    return { id: `${source}->${target}`, source, target };
}
