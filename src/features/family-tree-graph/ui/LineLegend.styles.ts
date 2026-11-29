import { Panel } from "@xyflow/react";
import styled from "styled-components";

export const LineLegendPanel = styled(Panel)`
    padding: ${({ theme }) => theme.spacing.sm};
    font-size: 0.75rem;
    color: ${({ theme }) => theme.colors.text};
    background: ${({ theme }) => theme.colors.background};
    border: 1px solid ${({ theme }) => theme.colors.border};
`;

export const LineLegendList = styled.ul`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.spacing.sm};
    margin: 0;
    padding: 0;
    list-style: none;
`;

export const LineLegendItem = styled.li`
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.spacing.sm};
`;

export const LineLegendSample = styled.svg`
    width: 2rem;
    height: 0.75rem;
`;
