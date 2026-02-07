// Type definitions for component packages and metadata

export interface AthrComponentMetadata {
    className: string;      // AButton
    tagName: string;        // ay-button
    icon: string;           // SVG or path to png
    category: string;       // 'Standard', 'Data', 'Layout'
    properties: any[];     // The @AytrProp data
}

export interface AthrPackage {
    id: string;             // 'aytr.standard.ui'
    name: string;           // 'Standard UI Set'
    version: string;
    isSystem: boolean;      // If true, hide "Uninstall" button
    entryPath: string;      // Path to the runtime JS
    components: AthrComponentMetadata[];
}
