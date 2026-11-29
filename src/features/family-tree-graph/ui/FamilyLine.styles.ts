import styled from "styled-components";
import type { LineKind } from "../model/layout";

export const FamilyLineStroke = styled.path<{ $kind: LineKind }>`
    fill: none;
    stroke: ${({ theme }) => theme.colors.border};
    stroke-width: 1px;
    stroke-dasharray: ${({ $kind }) => ($kind === "siblings" ? "5 4" : "none")};
`;

// The ring is filled, so the line to the children seems to hang from its bottom.
export const FamilyLineRing = styled.circle`
    fill: ${({ theme }) => theme.colors.background};
    stroke: ${({ theme }) => theme.colors.border};
    stroke-width: 1px;
`;
