import type { XYPosition } from "@xyflow/react";
import type { LineKind } from "../model/layout";
import { FamilyLineRing, FamilyLineStroke } from "./FamilyLine.styles";

const RING_RADIUS = 5;

type FamilyLineProps = {
    kind: LineKind;
    points: XYPosition[];
};

/**
 * Draws a line from one point to the next, in the style of its relationship.
 * Partners get a ring in the middle, siblings a dashed line, and parents and children a plain one.
 */
export function FamilyLine({ kind, points }: FamilyLineProps) {
    const path = points
        .map(({ x, y }, index) => `${index === 0 ? "M" : "L"} ${x} ${y}`)
        .join(" ");
    const start = points.at(0);
    const end = points.at(-1);

    return (
        <>
            <FamilyLineStroke $kind={kind} d={path} />
            {kind === "partners" && start && end && (
                <FamilyLineRing
                    cx={(start.x + end.x) / 2}
                    cy={(start.y + end.y) / 2}
                    r={RING_RADIUS}
                />
            )}
        </>
    );
}
