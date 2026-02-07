// Custom Text Editor Provider for .aytr files

import * as vscode from 'vscode';
import * as path from 'path';

export interface LayoutRect {
    x: number;
    y: number;
    w?: number;
    h?: number;
}

export interface DesignComponent {
    id: string;
    type: string;
    props?: Record<string, unknown>;
    layout?: LayoutRect;
}

const PALETTE_COMPONENTS = [
    { type: 'ay-button', label: 'Button', category: 'Standard' },
    { type: 'ay-label', label: 'Label', category: 'Standard' },
    { type: 'ay-input', label: 'Input', category: 'Standard' },
    { type: 'ay-panel', label: 'Panel', category: 'Layout' },
];

export class AytrEditorProvider implements vscode.CustomTextEditorProvider {
    public static register(context: vscode.ExtensionContext): vscode.Disposable {
        const provider = new AytrEditorProvider(context);
        return vscode.window.registerCustomEditorProvider(
            'aytr.designer',
            provider,
            { webviewOptions: { retainContextWhenHidden: true } }
        );
    }

    private static readonly viewType = 'aytr.designer';

    constructor(private readonly context: vscode.ExtensionContext) {}

    public async resolveCustomTextEditor(
        document: vscode.TextDocument,
        webviewPanel: vscode.WebviewPanel,
        _token: vscode.CancellationToken
    ): Promise<void> {
        webviewPanel.webview.options = {
            enableScripts: true,
            localResourceRoots: [this.context.extensionUri],
        };

        const getDesign = (): { form?: string; components?: DesignComponent[] } => {
            let design: { form?: string; components?: DesignComponent[] } = {};
            try {
                const text = document.getText();
                if (text.trim()) {
                    design = JSON.parse(text);
                }
            } catch {
                // Invalid JSON
            }
            return design;
        };

        const updateWebview = () => {
            const baseName = path.basename(document.fileName, '.aytr');
            const dir = path.dirname(document.fileName);
            const basePath = path.join(dir, `${baseName}.base.ts`);
            const implPath = path.join(dir, `${baseName}.ts`);
            const design = getDesign();
            const formName = design.form || baseName;

            webviewPanel.webview.html = this.getHtml(webviewPanel.webview, {
                formName,
                basePath,
                implPath,
                documentDir: dir,
                design,
            });
        };

        updateWebview();

        webviewPanel.webview.onDidReceiveMessage((msg: { type: string; design?: unknown }) => {
            if (msg.type === 'updateDesign' && msg.design) {
                const design = msg.design as { form?: string; components?: DesignComponent[] };
                const text = JSON.stringify(design, null, 2);
                const edit = new vscode.WorkspaceEdit();
                const fullRange = new vscode.Range(0, 0, document.lineCount, 0);
                edit.replace(document.uri, fullRange, text);
                vscode.workspace.applyEdit(edit);
            }
        });

        const changeSubscription = vscode.workspace.onDidChangeTextDocument((e) => {
            if (e.document.uri.toString() === document.uri.toString()) {
                updateWebview();
            }
        });

        webviewPanel.onDidDispose(() => changeSubscription.dispose());
    }

    private getHtml(
        webview: vscode.Webview,
        opts: {
            formName: string;
            basePath: string;
            implPath: string;
            documentDir: string;
            design: { form?: string; components?: DesignComponent[] };
        }
    ): string {
        const designJson = JSON.stringify(opts.design);
        const paletteItems = PALETTE_COMPONENTS.map(
            (c) => `<div class="palette-item" draggable="true" data-type="${escapeHtml(c.type)}" data-label="${escapeHtml(c.label)}">
                <span class="palette-icon">${getIconForType(c.type)}</span>
                <span>${escapeHtml(c.label)}</span>
            </div>`
        ).join('\n');

        return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Aytr Designer - ${escapeHtml(opts.formName)}</title>
    <style>
        * { box-sizing: border-box; }
        body {
            font-family: var(--vscode-font-family, system-ui, sans-serif);
            font-size: 13px;
            color: var(--vscode-foreground);
            background: var(--vscode-editor-background);
            margin: 0;
            padding: 0;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
        }
        .designer-header {
            padding: 12px 16px;
            border-bottom: 1px solid var(--vscode-widget-border);
            flex-shrink: 0;
        }
        .designer-header h1 {
            font-size: 14px;
            font-weight: 600;
            margin: 0;
        }
        .designer-layout {
            display: flex;
            flex: 1;
            min-height: 0;
        }
        .palette {
            width: 180px;
            flex-shrink: 0;
            border-right: 1px solid var(--vscode-widget-border);
            padding: 12px;
            overflow-y: auto;
        }
        .palette h3 {
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: var(--vscode-descriptionForeground);
            margin: 0 0 8px 0;
        }
        .palette-item {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 8px 10px;
            margin-bottom: 4px;
            background: var(--vscode-button-secondaryBackground);
            color: var(--vscode-button-secondaryForeground);
            border-radius: 4px;
            cursor: grab;
            font-size: 12px;
            user-select: none;
        }
        .palette-item:hover {
            background: var(--vscode-button-secondaryHoverBackground);
        }
        .palette-item:active {
            cursor: grabbing;
        }
        .palette-icon {
            font-size: 14px;
            opacity: 0.9;
        }
        .canvas-area {
            flex: 1;
            padding: 24px;
            overflow: auto;
        }
        .canvas {
            position: relative;
            min-width: 400px;
            min-height: 300px;
            background: var(--vscode-editorWidget-background);
            border: 2px dashed var(--vscode-widget-border);
            border-radius: 8px;
            transition: background 0.15s, border-color 0.15s;
        }
        .canvas-inner {
            position: relative;
            min-height: 280px;
            width: 100%;
        }
        .canvas.drag-over {
            background: var(--vscode-inputValidation-infoBackground);
            border-color: var(--vscode-focusBorder);
        }
        .canvas-empty {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--vscode-descriptionForeground);
            font-size: 12px;
            pointer-events: none;
        }
        .designer-widget {
            position: absolute;
            cursor: move;
            box-sizing: border-box;
            outline: 1px solid transparent;
        }
        .designer-widget:hover, .designer-widget.selected {
            outline-color: var(--vscode-focusBorder);
            outline-width: 2px;
        }
        .designer-widget .widget-delete {
            position: absolute;
            top: -8px;
            right: -8px;
            width: 18px;
            height: 18px;
            background: var(--vscode-errorForeground);
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            cursor: pointer;
            opacity: 0;
            z-index: 10;
        }
        .designer-widget:hover .widget-delete, .designer-widget.selected .widget-delete {
            opacity: 1;
        }
        .designer-widget .widget-delete:hover {
            opacity: 1;
            background: var(--vscode-errorBackground);
        }
        .preview-button {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 6px 12px;
            background: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: 1px solid var(--vscode-button-border);
            border-radius: 4px;
            font-size: 13px;
            font-family: inherit;
            pointer-events: none;
        }
        .preview-label {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            padding: 4px 0;
            font-size: 13px;
            color: var(--vscode-foreground);
            pointer-events: none;
        }
        .preview-input {
            width: 100%;
            height: 100%;
            padding: 6px 10px;
            background: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border: 1px solid var(--vscode-input-border);
            border-radius: 4px;
            font-size: 13px;
            font-family: inherit;
            pointer-events: none;
        }
        .preview-panel {
            width: 100%;
            height: 100%;
            background: var(--vscode-editor-inactiveSelectionBackground);
            border: 1px dashed var(--vscode-widget-border);
            border-radius: 4px;
            pointer-events: none;
        }
    </style>
</head>
<body>
    <div class="designer-header">
        <h1>${escapeHtml(opts.formName)}</h1>
    </div>
    <div class="designer-layout">
        <div class="palette">
            <h3>Components</h3>
            ${paletteItems}
        </div>
        <div class="canvas-area">
            <div class="canvas" id="canvas">
                <div class="canvas-inner" id="canvasInner"></div>
            </div>
        </div>
    </div>
    <script>
        const vscode = acquireVsCodeApi();
        let design = ${designJson.replace(/</g, '\\u003c')};

        const DEFAULT_SIZE = {
            'ay-button': { w: 100, h: 32 },
            'ay-label': { w: 140, h: 24 },
            'ay-input': { w: 180, h: 32 },
            'ay-panel': { w: 200, h: 100 }
        };

        function ensureDesign() {
            if (!design.components) design.components = [];
            if (!design.form) design.form = 'Form';
            // Migrate: assign layout to components that lack it
            let y = 16;
            design.components.forEach(c => {
                if (!c.layout) {
                    const ds = DEFAULT_SIZE[c.type] || { w: 100, h: 32 };
                    c.layout = { x: 16, y: y, w: ds.w, h: ds.h };
                    y += ds.h + 8;
                }
            });
        }
        ensureDesign();

        function uniqueId(prefix) {
            let n = 0;
            const ids = new Set((design.components || []).map(c => c.id));
            while (ids.has(prefix + n)) n++;
            return prefix + n;
        }

        function defaultProps(type) {
            if (type === 'ay-button') return { caption: 'Button' };
            if (type === 'ay-label') return { text: 'Label' };
            if (type === 'ay-input') return { placeholder: 'Input' };
            if (type === 'ay-panel') return {};
            return {};
        }

        function prefixForType(type) {
            const m = type.match(/ay-(\\\\w+)/);
            return m ? m[1].slice(0, 3) : 'cmp';
        }

        function previewHtml(c) {
            const p = c.props || {};
            const l = c.layout || { x: 0, y: 0, w: 100, h: 32 };
            const w = l.w || 100, h = l.h || 32;
            let inner = '';
            if (c.type === 'ay-button') inner = '<div class="preview-button">' + escapeHtml(String(p.caption || 'Button')) + '</div>';
            else if (c.type === 'ay-label') inner = '<div class="preview-label">' + escapeHtml(String(p.text || 'Label')) + '</div>';
            else if (c.type === 'ay-input') inner = '<div class="preview-input">' + escapeHtml(String(p.placeholder || 'Input')) + '</div>';
            else if (c.type === 'ay-panel') inner = '<div class="preview-panel"></div>';
            else inner = '<div class="preview-label">' + escapeHtml(c.type) + '</div>';
            return '<div class="designer-widget" data-id="' + escapeAttr(c.id) + '" style="left:' + l.x + 'px;top:' + l.y + 'px;width:' + w + 'px;height:' + h + 'px">' +
                '<span class="widget-delete" data-delete="' + escapeAttr(c.id) + '" title="Remove">×</span>' + inner + '</div>';
        }

        function renderCanvas() {
            const el = document.getElementById('canvasInner');
            const list = design.components || [];
            el.innerHTML = list.length === 0
                ? '<div class="canvas-empty">Drag components from the palette</div>'
                : list.map(c => previewHtml(c)).join('');
            el.querySelectorAll('.designer-widget').forEach(widget => {
                setupWidgetDrag(widget);
                widget.querySelector('.widget-delete').addEventListener('click', (e) => {
                    e.stopPropagation();
                    design.components = design.components.filter(c => c.id !== e.target.getAttribute('data-delete'));
                    persist();
                });
            });
        }

        function setupWidgetDrag(widget) {
            widget.draggable = false;
            let startX, startY, startLeft, startTop;
            widget.addEventListener('mousedown', (e) => {
                if (e.target.classList.contains('widget-delete')) return;
                e.preventDefault();
                const id = widget.getAttribute('data-id');
                const c = design.components.find(x => x.id === id);
                if (!c || !c.layout) return;
                startX = e.clientX;
                startY = e.clientY;
                startLeft = c.layout.x;
                startTop = c.layout.y;
                widget.classList.add('selected');
                const onMove = (e2) => {
                    c.layout.x = Math.max(0, startLeft + e2.clientX - startX);
                    c.layout.y = Math.max(0, startTop + e2.clientY - startY);
                    widget.style.left = c.layout.x + 'px';
                    widget.style.top = c.layout.y + 'px';
                };
                const onUp = () => {
                    document.removeEventListener('mousemove', onMove);
                    document.removeEventListener('mouseup', onUp);
                    widget.classList.remove('selected');
                    persist();
                };
                document.addEventListener('mousemove', onMove);
                document.addEventListener('mouseup', onUp);
            });
        }

        function escapeHtml(s) {
            const d = document.createElement('div');
            d.textContent = s;
            return d.innerHTML;
        }
        function escapeAttr(s) {
            return String(s).replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }

        function persist() {
            vscode.postMessage({ type: 'updateDesign', design: design });
        }

        // Palette drag
        document.querySelectorAll('.palette-item').forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('application/aytr-type', item.getAttribute('data-type'));
                e.dataTransfer.setData('application/aytr-label', item.getAttribute('data-label') || '');
                e.dataTransfer.effectAllowed = 'copy';
            });
        });

        // Canvas drop
        const canvas = document.getElementById('canvas');
        const inner = document.getElementById('canvasInner');
        canvas.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
            canvas.classList.add('drag-over');
        });
        canvas.addEventListener('dragleave', () => canvas.classList.remove('drag-over'));
        canvas.addEventListener('drop', (e) => {
            e.preventDefault();
            canvas.classList.remove('drag-over');
            const type = e.dataTransfer.getData('application/aytr-type');
            if (!type) return;
            const rect = canvas.getBoundingClientRect();
            const x = Math.max(0, e.clientX - rect.left - 8);
            const y = Math.max(0, e.clientY - rect.top - 8);
            const ds = DEFAULT_SIZE[type] || { w: 100, h: 32 };
            const prefix = prefixForType(type);
            const id = uniqueId(prefix);
            const comp = { id, type, props: defaultProps(type), layout: { x, y, w: ds.w, h: ds.h } };
            design.components = design.components || [];
            design.components.push(comp);
            persist();
        });

        renderCanvas();
    </script>
</body>
</html>`;
    }
}

function getIconForType(type: string): string {
    const icons: Record<string, string> = {
        'ay-button': '🔘',
        'ay-label': '🏷️',
        'ay-input': '📝',
        'ay-panel': '▦',
    };
    return icons[type] || '◇';
}

function escapeHtml(s: string): string {
    return s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
