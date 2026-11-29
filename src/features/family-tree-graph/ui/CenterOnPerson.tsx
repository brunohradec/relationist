import { useReactFlow } from "@xyflow/react";
import { useEffect, useRef } from "react";
import type { FamilyTree } from "@/entities/family-tree";

type CenterOnPersonProps = {
    personId: string | undefined;
    familyTree: FamilyTree;
    isLayoutReady: boolean;
};

/**
 * Moves the view so the person is in the middle, at normal size.
 * Without a person, the whole tree is fitted into the view.
 * It happens once for each file and person, so expanding relatives doesn't move the view.
 * It must be placed inside ReactFlow.
 */
export function CenterOnPerson({
    personId,
    familyTree,
    isLayoutReady,
}: CenterOnPersonProps) {
    const { fitView } = useReactFlow();
    const centeredOn = useRef<{ familyTree: FamilyTree; personId?: string }>(
        undefined,
    );

    useEffect(() => {
        const isCentered =
            centeredOn.current?.familyTree === familyTree &&
            centeredOn.current.personId === personId;

        // While the new layout is not ready, the old tree is still on screen.
        if (!isLayoutReady || isCentered) {
            return;
        }

        centeredOn.current = { familyTree, personId };
        void fitView({
            nodes: personId ? [{ id: personId }] : undefined,
            maxZoom: 1,
        });
    }, [fitView, personId, familyTree, isLayoutReady]);

    return null;
}
