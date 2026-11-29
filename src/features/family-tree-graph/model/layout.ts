import type { Edge, Node } from "@xyflow/react";
import ELK from "elkjs/lib/elk.bundled.js";
import type { Family, FamilyTree, Person } from "@/entities/family-tree";

const PERSON_NODE_WIDTH = 180;
const PERSON_NODE_HEIGHT = 60;
const FAMILY_NODE_SIZE = 8;

export type PersonNodeType = Node<{ person: Person }, "person">;
type FamilyNodeType = Node<Record<string, never>, "family">;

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
export async function layoutFamilyTree(familyTree: FamilyTree) {
    const nodes = [
        ...familyTree.people.map(createPersonNode),
        ...familyTree.families.map(createFamilyNode),
    ];
    const edges = createEdges(familyTree);

    const graph = await elk.layout({
        id: "root",
        layoutOptions: LAYOUT_OPTIONS,
        children: nodes.map(({ id, width, height }) => ({ id, width, height })),
        edges: edges.map(({ id, source, target }) => ({
            id,
            sources: [source],
            targets: [target],
        })),
    });

    const positions = new Map(
        graph.children?.map(({ id, x = 0, y = 0 }) => [id, { x, y }]),
    );

    return {
        nodes: nodes.map((node) => ({
            ...node,
            position: positions.get(node.id) ?? node.position,
        })),
        edges,
    };
}

// Nodes start at the origin until ELK gives them a position.
function createPersonNode(person: Person): PersonNodeType {
    return {
        id: person.id,
        type: "person",
        position: { x: 0, y: 0 },
        width: PERSON_NODE_WIDTH,
        height: PERSON_NODE_HEIGHT,
        data: { person },
    };
}

function createFamilyNode(family: Family): FamilyNodeType {
    return {
        id: family.id,
        type: "family",
        position: { x: 0, y: 0 },
        width: FAMILY_NODE_SIZE,
        height: FAMILY_NODE_SIZE,
        data: {},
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
