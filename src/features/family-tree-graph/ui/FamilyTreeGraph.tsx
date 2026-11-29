import { ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/base.css";
import { useFamilyTreeStore, useFocusedPersonId } from "@/entities/family-tree";
import { useFamilyTreeLayout } from "../api/queries";
import { useExpandedPeopleStore } from "../model/store";
import { CenterOnPerson } from "./CenterOnPerson";
import { FamilyTreeGraphCanvas } from "./FamilyTreeGraph.styles";
import { KeepPersonInPlace } from "./KeepPersonInPlace";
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
    const focusedPersonId = useFocusedPersonId();
    const expandedIds = useExpandedPeopleStore((state) => state.expandedIds);
    const lastToggledId = useExpandedPeopleStore(
        (state) => state.lastToggledId,
    );
    const {
        data: layout,
        isPending,
        isError,
        isPlaceholderData,
    } = useFamilyTreeLayout(familyTree, focusedPersonId, expandedIds);

    if (!familyTree) {
        return <p>Choose a GEDCOM file to see its family tree.</p>;
    }

    if (isPending) {
        return <p>Arranging the family tree...</p>;
    }

    if (isError) {
        return <p role="alert">The family tree could not be arranged.</p>;
    }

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
                    personId={focusedPersonId}
                    familyTree={familyTree}
                    isLayoutReady={!isPlaceholderData}
                />
                <KeepPersonInPlace
                    personId={lastToggledId}
                    nodes={layout.nodes}
                />
            </ReactFlow>
        </FamilyTreeGraphCanvas>
    );
}
