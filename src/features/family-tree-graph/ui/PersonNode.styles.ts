import { Handle } from "@xyflow/react";
import styled from "styled-components";

// The node's size is set by the layout, so the box fills it.
export const PersonNodeBox = styled.div`
    position: relative;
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

export const PersonNodeToggle = styled.button`
    position: absolute;
    right: ${({ theme }) => theme.spacing.sm};
    bottom: ${({ theme }) => theme.spacing.sm};
    min-width: 1.75rem;
    padding: 0 0.25rem;
    font: inherit;
    font-size: 0.75rem;
    color: ${({ theme }) => theme.colors.text};
    background: ${({ theme }) => theme.colors.background};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 999px;
    cursor: pointer;
`;
