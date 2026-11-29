import { useReactFlow, type Node } from "@xyflow/react";
import { useEffect, useRef } from "react";
import type { FamilyTree } from "@/entities/family-tree";

type AdjustViewportProps = {
    familyTree: FamilyTree;
    focusedPersonId: string | undefined;
    toggledPersonId: string | undefined;
    nodes: Node[];
    isLayoutReady: boolean;
};

/**
 * Moves the view when the tree is arranged again.
 * For a new file or person, it centers on the person at normal size,
 * or fits the whole tree into the view when no one is centered.
 * Otherwise it keeps the person who was just expanded or collapsed where they were on screen,
 * so the box that was clicked doesn't jump away.
 * It must be placed inside ReactFlow.
 */
export function AdjustViewport({
    familyTree,
    focusedPersonId,
    toggledPersonId,
    nodes,
    isLayoutReady,
}: AdjustViewportProps) {
    const { fitView, getViewport, setViewport } = useReactFlow();
    const centeredOn = useRef<{ familyTree: FamilyTree; personId?: string }>(
        undefined,
    );
    const previousNodes = useRef(nodes);

    useEffect(() => {
        const before = findPosition(previousNodes.current, toggledPersonId);
        const after = findPosition(nodes, toggledPersonId);
        previousNodes.current = nodes;

        // While the new layout is not ready, the old tree is still on screen.
        if (!isLayoutReady) {
            return;
        }

        const isCentered =
            centeredOn.current?.familyTree === familyTree &&
            centeredOn.current.personId === focusedPersonId;

        if (!isCentered) {
            centeredOn.current = { familyTree, personId: focusedPersonId };
            void fitView({
                nodes: focusedPersonId ? [{ id: focusedPersonId }] : undefined,
                maxZoom: 1,
            });
            return;
        }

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
    }, [
        fitView,
        getViewport,
        setViewport,
        familyTree,
        focusedPersonId,
        toggledPersonId,
        nodes,
        isLayoutReady,
    ]);

    return null;
}

function findPosition(nodes: Node[], personId: string | undefined) {
    return nodes.find((node) => node.id === personId)?.position;
}
