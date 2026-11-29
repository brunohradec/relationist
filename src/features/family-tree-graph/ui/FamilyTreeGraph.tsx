import { ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/base.css";
import {
    useFamilyTreeStore,
    useFocusedPersonStore,
} from "@/entities/family-tree";
import { useFamilyTreeLayout } from "../api/queries";
import { collapseFamilyTree } from "../model/collapse";
import { useExpandedPeopleStore } from "../model/store";
import { CenterOnPerson } from "./CenterOnPerson";
import { FamilyTreeGraphCanvas } from "./FamilyTreeGraph.styles";
import { KeepPersonInPlace } from "./KeepPersonInPlace";
import { PersonNode, type PersonNodeType } from "./PersonNode";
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
    const expandedIds = useExpandedPeopleStore((state) => state.expandedIds);
    const lastToggledId = useExpandedPeopleStore(
        (state) => state.lastToggledId,
    );
    const collapsedTree =
        familyTree &&
        collapseFamilyTree(familyTree, focusedPersonId, expandedIds);
    const {
        data: layout,
        isPending,
        isError,
        isPlaceholderData,
    } = useFamilyTreeLayout(collapsedTree?.familyTree);

    if (!familyTree || !collapsedTree) {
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
    const nodes: PersonNodeType[] = layout.nodes.map((node) => ({
        ...node,
        data: {
            ...node.data,
            hiddenRelativeCount:
                collapsedTree.hiddenRelativeCounts.get(node.id) ?? 0,
        },
    }));

    return (
        <FamilyTreeGraphCanvas>
            <ReactFlow
                nodes={nodes}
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
                    familyTree={familyTree}
                    isLayoutReady={!isPlaceholderData}
                />
                <KeepPersonInPlace personId={lastToggledId} nodes={nodes} />
            </ReactFlow>
        </FamilyTreeGraphCanvas>
    );
}
