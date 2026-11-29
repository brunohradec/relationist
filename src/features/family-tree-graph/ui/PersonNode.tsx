import { Position, type Node, type NodeProps } from "@xyflow/react";
import { formatLifespan, type Person } from "@/entities/family-tree";
import { useExpandedPeopleStore } from "../model/store";
import {
    PersonNodeBox,
    PersonNodeHandle,
    PersonNodeToggle,
} from "./PersonNode.styles";

export type PersonNodeType = Node<
    { person: Person; hiddenRelativeCount: number },
    "person"
>;

export function PersonNode({ data }: NodeProps<PersonNodeType>) {
    const { person, hiddenRelativeCount } = data;
    const lifespan = formatLifespan(person);
    const isExpanded = useExpandedPeopleStore((state) =>
        state.expandedIds.includes(person.id),
    );
    const toggleExpanded = useExpandedPeopleStore(
        (state) => state.toggleExpanded,
    );
    const canToggle = isExpanded || hiddenRelativeCount > 0;

    return (
        <PersonNodeBox>
            <PersonNodeHandle type="target" position={Position.Top} />
            <div>{person.name ?? "Unknown name"}</div>
            {lifespan && <div>{lifespan}</div>}
            {canToggle && (
                <PersonNodeToggle
                    type="button"
                    aria-label={
                        isExpanded
                            ? "Hide relatives"
                            : `Show ${hiddenRelativeCount} hidden relatives`
                    }
                    onClick={() => toggleExpanded(person.id)}
                >
                    {isExpanded ? "−" : `+${hiddenRelativeCount}`}
                </PersonNodeToggle>
            )}
            <PersonNodeHandle type="source" position={Position.Bottom} />
        </PersonNodeBox>
    );
}
