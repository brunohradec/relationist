import type { Edge, Node, XYPosition } from "@xyflow/react";
import type { ElkExtendedEdge, ElkNode, ElkPort } from "elkjs/lib/elk-api";
import ELK from "elkjs/lib/elk.bundled.js";
import type { Family, FamilyTree, Person } from "@/entities/family-tree";
import { groupPartners } from "./partners";

const PERSON_NODE_WIDTH = 180;
const PERSON_NODE_HEIGHT = 60;
const PARTNER_GAP = 40;
const ORIGIN: XYPosition = { x: 0, y: 0 };

export type PersonLayoutNode = Node<{ person: Person }, "person">;
export type RoutedEdgeType = Edge<{ points: XYPosition[] }, "routed">;

const elk = new ELK();

const LAYOUT_OPTIONS = {
    "elk.algorithm": "layered",
    "elk.direction": "DOWN",
    // Lines are made of straight segments that meet at right angles.
    "elk.edgeRouting": "ORTHOGONAL",
    // Centers each couple above their children.
    "elk.layered.nodePlacement.bk.fixedAlignment": "BALANCED",
    "elk.spacing.nodeNode": "30",
    "elk.layered.spacing.nodeNodeBetweenLayers": "40",
    "elk.layered.spacing.edgeNodeBetweenLayers": "20",
    "elk.layered.spacing.edgeEdgeBetweenLayers": "15",
};

/**
 * Places every person on the canvas and plans the lines between them.
 * Partners are laid out as one group, side by side, with a line between them.
 * The line to their children starts from the middle of that line.
 */
export async function layoutFamilyTree(familyTree: FamilyTree) {
    const families = removeMissingPeople(familyTree);
    const groups = groupPartners(familyTree.people, families);
    const offsets = getOffsetsInGroup(groups);

    const graph = await elk.layout({
        id: "root",
        layoutOptions: LAYOUT_OPTIONS,
        children: groups.map((group) => toElkNode(group, families, offsets)),
        edges: families.flatMap(toElkEdges),
    });

    const groupPositions = new Map(
        graph.children?.map(({ id, x = 0, y = 0 }) => [id, { x, y }]),
    );
    const positions = new Map<string, XYPosition>();
    for (const group of groups) {
        const { x, y } = groupPositions.get(getGroupId(group)) ?? ORIGIN;
        for (const id of group) {
            positions.set(id, { x: x + (offsets.get(id) ?? 0), y });
        }
    }
    const routes = new Map(
        graph.edges?.map((edge) => [edge.id, getRoutePoints(edge)]),
    );

    return {
        nodes: familyTree.people.map((person) =>
            createPersonNode(person, positions.get(person.id) ?? ORIGIN),
        ),
        edges: families.flatMap((family) =>
            createFamilyEdges(family, positions, routes),
        ),
    };
}

// A broken file can point to people who are not in it.
// ELK fails on a line to a missing node, so those links are left out.
function removeMissingPeople({ people, families }: FamilyTree): Family[] {
    const personIds = new Set(people.map((person) => person.id));

    return families.map((family) => ({
        ...family,
        partnerIds: family.partnerIds.filter((id) => personIds.has(id)),
        childIds: family.childIds.filter((id) => personIds.has(id)),
    }));
}

/** Finds how far each person is from the left edge of their group. */
function getOffsetsInGroup(groups: string[][]) {
    const offsets = new Map<string, number>();

    for (const group of groups) {
        group.forEach((id, index) => {
            offsets.set(id, index * (PERSON_NODE_WIDTH + PARTNER_GAP));
        });
    }

    return offsets;
}

function getGroupId(group: string[]) {
    return `group:${group.join("+")}`;
}

/**
 * Describes a group of partners to ELK as one node.
 * Each person has a port at their top center, where the line from their parents arrives.
 * Each family has a port at the bottom, below the middle of the partners,
 * where the line to their children leaves.
 * Lines that share a port are drawn together, so the children branch off one line.
 */
function toElkNode(
    group: string[],
    families: Family[],
    offsets: Map<string, number>,
): ElkNode {
    const width =
        group.length * PERSON_NODE_WIDTH + (group.length - 1) * PARTNER_GAP;

    const personPorts = group.map((id) =>
        createPort(
            `${id}:top`,
            (offsets.get(id) ?? 0) + PERSON_NODE_WIDTH / 2,
            0,
            "NORTH",
        ),
    );
    const familyPorts = families
        .filter((family) => family.partnerIds.some((id) => group.includes(id)))
        .map((family) =>
            createPort(
                `${family.id}:children`,
                getMiddleOfPartners(family, offsets),
                PERSON_NODE_HEIGHT,
                "SOUTH",
            ),
        );

    return {
        id: getGroupId(group),
        width,
        height: PERSON_NODE_HEIGHT,
        layoutOptions: { "elk.portConstraints": "FIXED_POS" },
        ports: [...personPorts, ...familyPorts],
    };
}

function createPort(
    id: string,
    x: number,
    y: number,
    side: "NORTH" | "SOUTH",
): ElkPort {
    return { id, x, y, layoutOptions: { "elk.port.side": side } };
}

// For a single parent, this is the middle of their box.
function getMiddleOfPartners(family: Family, offsets: Map<string, number>) {
    const centers = family.partnerIds.map(
        (id) => (offsets.get(id) ?? 0) + PERSON_NODE_WIDTH / 2,
    );

    return centers.reduce((sum, center) => sum + center, 0) / centers.length;
}

// Children without a known parent get no line.
function toElkEdges(family: Family): ElkExtendedEdge[] {
    if (family.partnerIds.length === 0) {
        return [];
    }

    return family.childIds.map((childId) => ({
        id: `${family.id}->${childId}`,
        sources: [`${family.id}:children`],
        targets: [`${childId}:top`],
    }));
}

function getRoutePoints({ sections = [] }: ElkExtendedEdge): XYPosition[] {
    return sections.flatMap(({ startPoint, bendPoints = [], endPoint }) => [
        startPoint,
        ...bendPoints,
        endPoint,
    ]);
}

function createPersonNode(
    person: Person,
    position: XYPosition,
): PersonLayoutNode {
    return {
        id: person.id,
        type: "person",
        position,
        width: PERSON_NODE_WIDTH,
        height: PERSON_NODE_HEIGHT,
        data: { person },
    };
}

/**
 * Creates the line between the partners and the lines to each child.
 * With two partners, the children's lines start from the middle of the partner line.
 * With one, they start at the bottom of the parent's box, where ELK starts them.
 */
function createFamilyEdges(
    family: Family,
    positions: Map<string, XYPosition>,
    routes: Map<string, XYPosition[]>,
): RoutedEdgeType[] {
    const [firstId, secondId] = family.partnerIds;

    if (!firstId) {
        return [];
    }

    const edges: RoutedEdgeType[] = [];
    let partnerLineMiddle: XYPosition | undefined;

    if (secondId) {
        const first = positions.get(firstId) ?? ORIGIN;
        const second = positions.get(secondId) ?? ORIGIN;
        const [left, right] =
            first.x < second.x ? [first, second] : [second, first];
        const y = left.y + PERSON_NODE_HEIGHT / 2;
        const start = { x: left.x + PERSON_NODE_WIDTH, y };
        const end = { x: right.x, y };

        edges.push(
            createEdge(`${family.id}:partners`, firstId, secondId, [
                start,
                end,
            ]),
        );
        partnerLineMiddle = { x: (start.x + end.x) / 2, y };
    }

    for (const childId of family.childIds) {
        const id = `${family.id}->${childId}`;
        const route = routes.get(id) ?? [];
        const points = partnerLineMiddle
            ? [partnerLineMiddle, ...route]
            : route;

        // React Flow needs a source node, so the line starts from the first partner.
        // Its shape comes only from the points.
        edges.push(createEdge(id, firstId, childId, points));
    }

    return edges;
}

function createEdge(
    id: string,
    source: string,
    target: string,
    points: XYPosition[],
): RoutedEdgeType {
    return { id, type: "routed", source, target, data: { points } };
}
