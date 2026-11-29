import { FamilyTreeGraph } from "@/features/family-tree-graph";
import { GedcomImport } from "@/features/gedcom-import";
import { PersonFocusPicker } from "@/features/person-focus";
import { HomePageViewLayout } from "./HomePageView.styles";

export function HomePageView() {
    return (
        <HomePageViewLayout>
            <GedcomImport />
            <PersonFocusPicker />
            <FamilyTreeGraph />
        </HomePageViewLayout>
    );
}
