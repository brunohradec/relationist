import { Position, type NodeProps } from "@xyflow/react";
import type { PersonNodeType } from "../model/layout";
import { formatLifespan } from "../model/lifespan";
import { PersonNodeBox, PersonNodeHandle } from "./PersonNode.styles";

export function PersonNode({ data }: NodeProps<PersonNodeType>) {
    const { person } = data;
    const lifespan = formatLifespan(person);

    return (
        <PersonNodeBox>
            <PersonNodeHandle type="target" position={Position.Top} />
            <div>{person.name ?? "Unknown name"}</div>
            {lifespan && <div>{lifespan}</div>}
            <PersonNodeHandle type="source" position={Position.Bottom} />
        </PersonNodeBox>
    );
}
