import type { LineKind } from "../model/layout";
import { FamilyLine } from "./FamilyLine";
import {
    LineLegendItem,
    LineLegendList,
    LineLegendPanel,
    LineLegendSample,
} from "./LineLegend.styles";

const LEGEND_ITEMS: { kind: LineKind; label: string }[] = [
    { kind: "partners", label: "Partners" },
    { kind: "children", label: "Parent and child" },
    { kind: "siblings", label: "Siblings" },
];

// A short line across the middle of the sample.
const SAMPLE_POINTS = [
    { x: 0, y: 6 },
    { x: 32, y: 6 },
];

/** Explains which kind of line stands for which relationship. */
export function LineLegend() {
    return (
        <LineLegendPanel position="bottom-left">
            <LineLegendList aria-label="Lines">
                {LEGEND_ITEMS.map(({ kind, label }) => (
                    <LineLegendItem key={kind}>
                        <LineLegendSample
                            viewBox="0 0 32 12"
                            aria-hidden="true"
                        >
                            <FamilyLine kind={kind} points={SAMPLE_POINTS} />
                        </LineLegendSample>
                        {label}
                    </LineLegendItem>
                ))}
            </LineLegendList>
        </LineLegendPanel>
    );
}
