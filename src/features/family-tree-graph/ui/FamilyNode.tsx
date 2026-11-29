import { Handle, Position } from "@xyflow/react";

/** The point where the lines from the partners meet and the lines to their children start. */
export function FamilyNode() {
    return (
        <>
            <Handle type="target" position={Position.Top} />
            <Handle type="source" position={Position.Bottom} />
        </>
    );
}
