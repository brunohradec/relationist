import { BaseEdge, type EdgeProps } from "@xyflow/react";
import type { RoutedEdgeType } from "../model/layout";

/** Draws a line along the route that the layout planned, from one point to the next. */
export function RoutedEdge({ data }: EdgeProps<RoutedEdgeType>) {
    const points = data?.points ?? [];
    const path = points
        .map(({ x, y }, index) => `${index === 0 ? "M" : "L"} ${x} ${y}`)
        .join(" ");

    return <BaseEdge path={path} />;
}
