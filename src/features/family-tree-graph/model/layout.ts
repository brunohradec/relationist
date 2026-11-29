import type { Edge, Node, XYPosition } from "@xyflow/react";
import type { ElkExtendedEdge, ElkNode, ElkPort } from "elkjs/lib/elk-api";
import ELK from "elkjs/lib/elk.bundled.js";
import type { Family, Person } from "@/entities/family-tree";
import type { CollapsedFamilyTree } from "./collapse";
import { groupPartners } from "./partners";

const PERSON_NODE_WIDTH = 180;
const PERSON_NODE_HEIGHT = 60;
const PARTNER_GAP = 40;
// The distance from one partner's left edge to the next one's.
const PARTNER_STEP = PERSON_NODE_WIDTH + PARTNER_GAP;
const ORIGIN: XYPosition = { x: 0, y: 0 };

export type PersonNodeType = Node<
    { person: Person; hiddenRelativeCount: number },
    "person"
>;
export type LineKind = "partners" | "children" | "siblings";
export type RoutedEdgeType = Edge<
    { kind: LineKind; points: XYPosition[] },
    "routed"
>;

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
export async function layoutFamilyTree({
    familyTree: { people, families },
    hiddenRelativeCounts,
}: CollapsedFamilyTree) {
    const groups = groupPartners(people, families);

    const graph = await elk.layout({
        id: "root",
        layoutOptions: LAYOUT_OPTIONS,
        children: groups.map((group) => toElkNode(group, families)),
        edges: families.flatMap(toElkEdges),
    });

    const groupPositions = new Map(
        graph.children?.map(({ id, x = 0, y = 0 }) => [id, { x, y }]),
    );
    const positions = new Map<string, XYPosition>();
    for (const group of groups) {
        const { x, y } = groupPositions.get(getGroupId(group)) ?? ORIGIN;
        group.forEach((id, index) => {
            positions.set(id, { x: x + index * PARTNER_STEP, y });
        });
    }
    const routes = new Map(
        graph.edges?.map((edge) => [edge.id, getRoutePoints(edge)]),
    );

    return {
        nodes: people.map((person) =>
            createPersonNode(
                person,
                positions.get(person.id) ?? ORIGIN,
                hiddenRelativeCounts.get(person.id) ?? 0,
            ),
        ),
        edges: families.flatMap((family) =>
            createFamilyEdges(family, positions, routes),
        ),
    };
}

function getGroupId(group: string[]) {
    return `group:${group.join("+")}`;
}

function getPersonPortId(personId: string) {
    return `${personId}:top`;
}

function getFamilyPortId(family: Family) {
    return `${family.id}:children`;
}

function getChildEdgeId(family: Family, childId: string) {
    return `${family.id}->${childId}`;
}

/** Finds how far the middle of a person's box is from the left edge of their group. */
function getCenterInGroup(group: string[], personId: string) {
    return group.indexOf(personId) * PARTNER_STEP + PERSON_NODE_WIDTH / 2;
}

/**
 * Describes a group of partners to ELK as one node.
 * Each person has a port at their top center, where the line from their parents arrives.
 * Each family has a port at the bottom, below the middle of the partners,
 * where the line to their children leaves.
 * Lines that share a port are drawn together, so the children branch off one line.
 */
function toElkNode(group: string[], families: Family[]): ElkNode {
    const personPorts = group.map((id) =>
        createPort(
            getPersonPortId(id),
            getCenterInGroup(group, id),
            0,
            "NORTH",
        ),
    );
    const familyPorts = families
        .filter((family) => family.partnerIds.some((id) => group.includes(id)))
        .map((family) =>
            createPort(
                getFamilyPortId(family),
                getMiddleOfPartners(family, group),
                PERSON_NODE_HEIGHT,
                "SOUTH",
            ),
        );

    return {
        id: getGroupId(group),
        width: group.length * PARTNER_STEP - PARTNER_GAP,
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
function getMiddleOfPartners(family: Family, group: string[]) {
    const centers = family.partnerIds.map((id) => getCenterInGroup(group, id));

    return centers.reduce((sum, center) => sum + center, 0) / centers.length;
}

// Children without a known parent get no line.
function toElkEdges(family: Family): ElkExtendedEdge[] {
    if (family.partnerIds.length === 0) {
        return [];
    }

    return family.childIds.map((childId) => ({
        id: getChildEdgeId(family, childId),
        sources: [getFamilyPortId(family)],
        targets: [getPersonPortId(childId)],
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
    hiddenRelativeCount: number,
): PersonNodeType {
    return {
        id: person.id,
        type: "person",
        position,
        width: PERSON_NODE_WIDTH,
        height: PERSON_NODE_HEIGHT,
        data: { person, hiddenRelativeCount },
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
    let partnerLine: RoutedEdgeType | undefined;
    let partnerLineMiddle: XYPosition | undefined;

    if (secondId) {
        const first = positions.get(firstId) ?? ORIGIN;
        const second = positions.get(secondId) ?? ORIGIN;
        const [left, right] =
            first.x < second.x ? [first, second] : [second, first];
        const y = left.y + PERSON_NODE_HEIGHT / 2;
        const start = { x: left.x + PERSON_NODE_WIDTH, y };
        const end = { x: right.x, y };

        partnerLine = createEdge(
            `${family.id}:partners`,
            "partners",
            firstId,
            secondId,
            [start, end],
        );
        partnerLineMiddle = { x: (start.x + end.x) / 2, y };
    }

    const hasSiblings = family.childIds.length > 1;
    for (const childId of family.childIds) {
        const id = getChildEdgeId(family, childId);
        const route = routes.get(id) ?? [];
        const points = partnerLineMiddle
            ? [partnerLineMiddle, ...route]
            : route;

        // React Flow needs a source node, so the line starts from the first partner.
        // Its shape comes only from the points.
        edges.push(
            ...createChildEdges(id, firstId, childId, points, hasSiblings),
        );
    }

    // Lines are drawn in order, so the partner line comes last to be drawn on top.
    if (partnerLine) {
        edges.push(partnerLine);
    }

    return edges;
}

/**
 * Splits the line to a child where it runs along the bar that joins the siblings.
 * The part above the bar comes from the parents and the part below it goes to the child.
 * A line that goes straight down, or an only child's line, stays whole.
 */
function createChildEdges(
    id: string,
    source: string,
    target: string,
    points: XYPosition[],
    hasSiblings: boolean,
): RoutedEdgeType[] {
    const isBarStart = (point: XYPosition, index: number) =>
        isHorizontal(point, points[index + 1]);
    const barStart = points.findIndex(isBarStart);
    const barEnd = points.findLastIndex(isBarStart) + 1;

    if (!hasSiblings || barStart === -1) {
        return [createEdge(id, "children", source, target, points)];
    }

    return [
        createEdge(
            `${id}:from-parents`,
            "children",
            source,
            target,
            points.slice(0, barStart + 1),
        ),
        createEdge(
            `${id}:siblings`,
            "siblings",
            source,
            target,
            points.slice(barStart, barEnd + 1),
        ),
        createEdge(
            `${id}:to-child`,
            "children",
            source,
            target,
            points.slice(barEnd),
        ),
    ];
}

function isHorizontal(from: XYPosition, to: XYPosition | undefined) {
    return to !== undefined && from.y === to.y && from.x !== to.x;
}

function createEdge(
    id: string,
    kind: LineKind,
    source: string,
    target: string,
    points: XYPosition[],
): RoutedEdgeType {
    return { id, type: "routed", source, target, data: { kind, points } };
}
