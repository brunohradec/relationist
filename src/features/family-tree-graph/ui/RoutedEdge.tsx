import type { EdgeProps } from "@xyflow/react";
import type { RoutedEdgeType } from "../model/layout";
import { FamilyLine } from "./FamilyLine";

/** Draws a line along the route that the layout planned. */
export function RoutedEdge({ data }: EdgeProps<RoutedEdgeType>) {
    if (!data) {
        return null;
    }

    return <FamilyLine kind={data.kind} points={data.points} />;
}
