import { useReactFlow } from "@xyflow/react";
import { useEffect } from "react";

type CenterOnPersonProps = {
    personId: string | undefined;
};

/**
 * Moves the view so the person is in the middle, at normal size.
 * Without a person, the whole tree is fitted into the view.
 * It must be placed inside ReactFlow.
 */
export function CenterOnPerson({ personId }: CenterOnPersonProps) {
    const { fitView } = useReactFlow();

    useEffect(() => {
        void fitView({
            nodes: personId ? [{ id: personId }] : undefined,
            maxZoom: 1,
        });
    }, [fitView, personId]);

    return null;
}
