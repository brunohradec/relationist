import { FamilyTreeGraph } from "@/features/family-tree-graph";
import { GedcomImport } from "@/features/gedcom-import";
import { HomePageViewLayout } from "./HomePageView.styles";

export function HomePageView() {
    return (
        <HomePageViewLayout>
            <GedcomImport />
            <FamilyTreeGraph />
        </HomePageViewLayout>
    );
}
