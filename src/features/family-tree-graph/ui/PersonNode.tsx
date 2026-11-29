import { Position, type NodeProps } from "@xyflow/react";
import { formatLifespan } from "@/entities/family-tree";
import type { PersonNodeType } from "../model/layout";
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
