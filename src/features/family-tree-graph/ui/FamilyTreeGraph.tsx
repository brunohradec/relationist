import { ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/base.css";
import {
    useFamilyTreeStore,
    useFocusedPersonStore,
} from "@/entities/family-tree";
import { useFamilyTreeLayout } from "../api/queries";
import { CenterOnPerson } from "./CenterOnPerson";
import { FamilyTreeGraphCanvas } from "./FamilyTreeGraph.styles";
import { PersonNode } from "./PersonNode";
import { RoutedEdge } from "./RoutedEdge";

const NODE_TYPES = {
    person: PersonNode,
};

const EDGE_TYPES = {
    routed: RoutedEdge,
};

export function FamilyTreeGraph() {
    const familyTree = useFamilyTreeStore((state) => state.familyTree);
    const focusedPersonId = useFocusedPersonStore(
        (state) => state.focusedPersonId,
    );
    const {
        data: layout,
        isPending,
        isError,
    } = useFamilyTreeLayout(familyTree);

    if (!familyTree) {
        return <p>Choose a GEDCOM file to see its family tree.</p>;
    }

    if (isPending) {
        return <p>Arranging the family tree...</p>;
    }

    if (isError) {
        return <p role="alert">The family tree could not be arranged.</p>;
    }

    // The remembered person may come from another file.
    const isFocusedPersonInTree = familyTree.people.some(
        (person) => person.id === focusedPersonId,
    );

    return (
        <FamilyTreeGraphCanvas>
            <ReactFlow
                nodes={layout.nodes}
                edges={layout.edges}
                nodeTypes={NODE_TYPES}
                edgeTypes={EDGE_TYPES}
                nodesDraggable={false}
                nodesConnectable={false}
                forceColorMode="light"
                proOptions={{ hideAttribution: true }}
            >
                <CenterOnPerson
                    personId={
                        isFocusedPersonInTree ? focusedPersonId : undefined
                    }
                />
            </ReactFlow>
        </FamilyTreeGraphCanvas>
    );
}
