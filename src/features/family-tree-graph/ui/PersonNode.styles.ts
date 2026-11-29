import { Handle } from "@xyflow/react";
import styled from "styled-components";

// The node's size is set by the layout, so the box fills it.
export const PersonNodeBox = styled.div`
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    overflow: hidden;
    padding: ${({ theme }) => theme.spacing.sm};
    border: 1px solid ${({ theme }) => theme.colors.border};
`;

// React Flow needs handles to connect lines to a node.
// The layout already plans where the lines go, so the handles stay hidden.
export const PersonNodeHandle = styled(Handle)`
    visibility: hidden;
`;
