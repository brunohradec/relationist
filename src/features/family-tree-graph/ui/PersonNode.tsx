import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { PersonNodeType } from "../model/layout";
import { formatLifespan } from "../model/lifespan";
import { PersonNodeBox } from "./PersonNode.styles";

export function PersonNode({ data }: NodeProps<PersonNodeType>) {
    const { person } = data;
    const lifespan = formatLifespan(person);

    return (
        <PersonNodeBox>
            <Handle type="target" position={Position.Top} />
            <div>{person.name ?? "Unknown name"}</div>
            {lifespan && <div>{lifespan}</div>}
            <Handle type="source" position={Position.Bottom} />
        </PersonNodeBox>
    );
}
