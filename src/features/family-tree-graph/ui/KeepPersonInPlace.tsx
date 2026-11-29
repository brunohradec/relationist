import { useReactFlow, type Node } from "@xyflow/react";
import { useEffect, useRef } from "react";

type KeepPersonInPlaceProps = {
    personId: string | undefined;
    nodes: Node[];
};

/**
 * Moves the view when the tree is arranged again, so the person stays where they were on screen.
 * Without it, the box that was just clicked could jump away.
 * It must be placed inside ReactFlow.
 */
export function KeepPersonInPlace({ personId, nodes }: KeepPersonInPlaceProps) {
    const { getViewport, setViewport } = useReactFlow();
    const previousNodes = useRef(nodes);

    useEffect(() => {
        const before = findPosition(previousNodes.current, personId);
        const after = findPosition(nodes, personId);
        previousNodes.current = nodes;

        if (!before || !after) {
            return;
        }

        const dx = after.x - before.x;
        const dy = after.y - before.y;

        if (dx === 0 && dy === 0) {
            return;
        }

        const { x, y, zoom } = getViewport();
        void setViewport({ x: x - dx * zoom, y: y - dy * zoom, zoom });
    }, [getViewport, setViewport, nodes, personId]);

    return null;
}

function findPosition(nodes: Node[], personId: string | undefined) {
    return nodes.find((node) => node.id === personId)?.position;
}
