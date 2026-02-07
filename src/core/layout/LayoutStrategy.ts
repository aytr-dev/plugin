// Layout strategy interfaces and engines
// This file will be implemented during Phase 6 of development

export interface LayoutProps {
    align?: 'fill' | 'top' | 'bottom' | 'left' | 'right' | 'none';
    padding?: string;
    gap?: string;
}

export interface ILayoutEngine {
    name: string;
    getContainerStyles(props: LayoutProps): string;
    getItemStyles(props: LayoutProps): string;
}
