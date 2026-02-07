# 🌌 Aytr Studio - Complete Technical Specification

## Project Overview

**Aytr Studio** is a Visual RAD (Rapid Application Development) extension for VS Code and Cursor. It enables developers to build Web Components using a visual drag-and-drop designer while maintaining clean, type-safe TypeScript code through a two-tier inheritance model.

**Brand Identity:**
- Domain: `aytr.dev`
- GitHub Organization: `aytr-dev`
- Component Class Prefix: `A` (e.g., `AButton`, `APanel`)
- HTML Tag Prefix: `ay-` (e.g., `<ay-button>`, `<ay-panel>`)
- File Extension: `.aytr` (or `.base.ts` for generated files)

---

## Core Architecture: Two-Tier Inheritance Model

### The Machine Tier (`*.base.ts`)
- **Auto-generated** by the Aytr Designer
- Contains Shadow DOM templates, interfaces, and abstract event hooks
- **Never manually edited** by developers
- Includes `IMain` interface for IoC/testing support

### The Logic Tier (`*.ts`)
- **Developer-managed** implementation files
- Extends the base class and implements abstract methods
- Contains all business logic and event handlers
- Clean, focused code without UI boilerplate

### Example Structure

```typescript
// Main.base.ts (Generated - DO NOT EDIT)
export interface IMain {
  btnLogin_click(e: Event): void;
  btnCancel_click(e: Event): void;
}

export abstract class MainBase extends HTMLElement implements IMain {
  protected root: ShadowRoot;
  protected btnLoginProps = { caption: 'Login', enabled: true };
  protected lblStatusProps = { text: 'Ready' };

  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.root.innerHTML = `
      <style>/* styles */</style>
      <ay-panel layout="flex">
        <ay-button id="btnLogin" caption="${this.btnLoginProps.caption}"></ay-button>
        <ay-label id="lblStatus" text="${this.lblStatusProps.text}"></ay-label>
      </ay-panel>
    `;
    this.root.getElementById('btnLogin')?.addEventListener('click', (e) => this.btnLogin_click(e));
  }

  abstract btnLogin_click(e: Event): void;
  abstract btnCancel_click(e: Event): void;
}
```

```typescript
// Main.ts (Developer Code)
import { MainBase } from './Main.base';

export class Main extends MainBase {
  btnLogin_click(e: Event) {
    this.lblStatusProps.text = 'Authenticating...';
    // Business logic here
  }

  btnCancel_click(e: Event) {
    // Cancel logic
  }
}

customElements.define('ay-main', Main);
```

---

## Extension Architecture

### 1. Custom Text Editor Provider

The extension must register a `vscode.CustomTextEditorProvider` for `.aytr` files that:

- Opens a React-based Webview when `.aytr` files are opened
- Provides a toggle (F12 shortcut) between Visual Designer and Code View
- In Code View, shows the **implementation file** (`.ts`), NOT the base file
- Maintains two-way sync between designer and source code

### 2. Three-Panel UI Layout

**Component Palette (Sidebar):**
- Lists all installed Aytr components
- Organized by category (Standard, Layout, Data, etc.)
- Drag-and-drop source for components
- Shows component icons and names

**Canvas (Center):**
- Visual design surface with drag-and-drop
- Renders actual `<ay-*>` Web Components
- Shows selection handles and alignment guides
- Supports snapping and visual feedback
- Toggle between Design and Code modes

**Property Inspector (Sidebar):**
- Grid-based property editor
- Shows properties for selected component
- Organized by category (Visual, Layout, Behavior)
- Real-time updates to source code

### 3. Component Package System (Dogfooding)

All components (including base set) must be installed via the same package system:

**Package Structure:**
```
aytr-standard-ui/
├── manifest.json          # Package metadata
├── runtime/               # Production code (stripped of design-time logic)
│   ├── AButton.ts
│   ├── APanel.ts
│   └── AInput.ts
└── design/                # IDE-only code
    ├── AButton.editor.ts  # Property definitions, icons
    └── icons/
        └── button.svg
```

**Package Manifest (`manifest.json`):**
```json
{
  "id": "aytr.standard.ui",
  "name": "Standard UI Components",
  "version": "1.0.0",
  "isSystem": true,
  "components": [
    {
      "className": "AButton",
      "tagName": "ay-button",
      "runtimePath": "./runtime/AButton.js",
      "designPath": "./design/AButton.editor.js",
      "icon": "./design/icons/button.svg",
      "category": "Standard"
    }
  ]
}
```

**System vs User Packages:**
- **System Packages**: Shipped with extension, cannot be uninstalled (only updated/repaired)
- **User Packages**: Installed via Marketplace or ZIP, full uninstall capability

---

## Component SDK Requirements

### Base Component Class

All Aytr components must extend `AytrBaseComponent`:

```typescript
// src/core/AytrBaseComponent.ts
export abstract class AytrBaseComponent extends HTMLElement {
  protected _isDesignMode: boolean = false;
  protected root: ShadowRoot;

  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open' });
  }

  set designMode(value: boolean) {
    this._isDesignMode = value;
    this.render();
  }

  connectedCallback() {
    this.render();
  }

  setProperty(key: string, value: any) {
    (this as any)[key] = value;
    this.render();
  }

  abstract render(): void;
}
```

### Property Decorator

Use `@AytrProp` to expose properties to the Property Inspector:

```typescript
// src/core/decorators.ts
export interface PropMetadata {
  label: string;
  type: 'string' | 'number' | 'boolean' | 'enum' | 'color';
  category?: string;
  options?: string[]; // For enums
}

export function AytrProp(metadata: PropMetadata) {
  return (target: any, propertyKey: string) => {
    if (process.env.NODE_ENV === 'development' || typeof __AYTR_DESIGN_MODE__ !== 'undefined') {
      const existingProps = Reflect.getMetadata('aytr:props', target) || [];
      existingProps.push({ propertyKey, ...metadata });
      Reflect.defineMetadata('aytr:props', existingProps, target);
    }
  };
}
```

### Example Component Implementation

```typescript
// packages/aytr-standard-ui/runtime/AButton.ts
import { AytrBaseComponent } from '../../../core/AytrBaseComponent';
import { AytrProp } from '../../../core/decorators';

export class AButton extends AytrBaseComponent {
  @AytrProp({ label: 'Caption', type: 'string', category: 'Visual' })
  public caption: string = 'Button';

  @AytrProp({ label: 'Enabled', type: 'boolean', category: 'Behavior' })
  public enabled: boolean = true;

  @AytrProp({ 
    label: 'Theme', 
    type: 'enum', 
    options: ['Primary', 'Secondary', 'Danger'],
    category: 'Visual' 
  })
  public theme: string = 'Primary';

  render() {
    this.shadowRoot!.innerHTML = `
      <style>
        button {
          width: 100%;
          height: 100%;
          cursor: ${this._isDesignMode ? 'move' : 'pointer'};
          opacity: ${this.enabled ? '1' : '0.5'};
        }
      </style>
      <button ${!this.enabled ? 'disabled' : ''} class="theme-${this.theme.toLowerCase()}">
        ${this.caption}
      </button>
    `;
  }
}

customElements.define('ay-button', AButton);
```

---

## Layout Engine System

### Strategy Pattern Implementation

```typescript
// src/core/layout/LayoutStrategy.ts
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
```

### Layout Engines

**FlexEngine:**
- Maps Aytr `align` properties to Flexbox
- Supports column/row directions
- Handles `fill`, `top`, `bottom`, `left`, `right` alignments

**AbsoluteEngine:**
- Uses pixel-perfect positioning
- Supports `top`, `left`, `width`, `height` properties
- Classic "precise" layout mode

**GridEngine:**
- CSS Grid-based layouts
- Row/column definitions
- Cell placement

### Layout Orchestrator

The designer must include a `LayoutOrchestrator` that:

- Calculates placement when dragging components
- Provides visual feedback (snap guides, insertion lines)
- Consults the target container's layout strategy
- Updates source code via AST manipulation

---

## Source Code Synchronization

### AST-Based Updates (ts-morph)

Use `ts-morph` for surgical source code updates:

```typescript
// src/core/SourceUpdater.ts
import { Project } from 'ts-morph';

export class SourceUpdater {
  private project: Project;

  updateBaseProperty(
    filePath: string, 
    componentId: string, 
    propertyName: string, 
    newValue: any
  ): void {
    const sourceFile = this.project.addSourceFileAtPath(filePath);
    const classDec = sourceFile.getClasses()[0];
    const propDeclaration = classDec.getProperty(`${componentId}Props`);
    
    if (propDeclaration) {
      // Update the property value in the object literal
      // Preserve formatting and comments
    }
    
    sourceFile.saveSync();
  }

  addComponent(
    filePath: string,
    componentType: string,
    componentId: string,
    placement: { x?: number; y?: number; index?: number }
  ): void {
    // Add component to template string
    // Add abstract method if event handler exists
    // Update implementation file with stub
  }
}
```

### Golden Rule: Developer Code is Sacred

- The designer may **append** stubs to implementation files
- The designer may **never delete** or overwrite developer-written code
- When adding event handlers, check if implementation exists before inserting stub

---

## File Structure

```
aytr-studio/
├── .cursorrules                    # Brand standards (no legacy references)
├── .github/                        # GitHub workflows and templates
├── package.json                    # VS Code extension manifest
├── tsconfig.json
├── webpack.config.js               # Bundle React designer
├── src/
│   ├── extension.ts                # Extension entry point
│   ├── providers/
│   │   └── AytrEditorProvider.ts   # Custom editor logic
│   ├── core/
│   │   ├── AytrBaseComponent.ts    # Base class for all components
│   │   ├── decorators.ts           # @AytrProp decorator
│   │   ├── SourceUpdater.ts        # AST manipulation
│   │   ├── PackageLoader.ts        # Component registry
│   │   └── layout/
│   │       ├── LayoutStrategy.ts   # Interfaces
│   │       ├── FlexEngine.ts
│   │       ├── AbsoluteEngine.ts
│   │       └── GridEngine.ts
│   └── designer/                   # React app for Webview
│       ├── index.tsx               # React entry point
│       ├── components/
│       │   ├── Canvas.tsx          # Drag-and-drop surface
│       │   ├── Palette.tsx         # Component sidebar
│       │   ├── Inspector.tsx       # Property grid
│       │   └── DesignFrame.tsx     # Wrapper for components
│       ├── hooks/
│       │   └── useDraggable.ts     # Drag logic
│       └── utils/
│           ├── snapping.ts          # Alignment calculations
│           └── LayoutOrchestrator.ts
├── packages/
│   └── aytr-standard-ui/           # Base component set
│       ├── manifest.json
│       ├── runtime/
│       │   ├── AButton.ts
│       │   ├── APanel.ts
│       │   ├── AInput.ts
│       │   └── ALabel.ts
│       └── design/
│           ├── AButton.editor.ts
│           └── icons/
└── builtin/                        # System packages (shipped with extension)
    └── aytr-standard-ui/
```

---

## VS Code Extension Configuration

### package.json Contributions

```json
{
  "name": "aytr-studio",
  "displayName": "Aytr Studio",
  "description": "Visual RAD tool for Web Components",
  "version": "0.1.0",
  "engines": {
    "vscode": "^1.80.0"
  },
  "categories": ["Visualization", "Other"],
  "activationEvents": [
    "onCustomEditor:aytr.designer"
  ],
  "main": "./out/extension.js",
  "contributes": {
    "customEditors": [
      {
        "viewType": "aytr.designer",
        "displayName": "Aytr Designer",
        "selector": [
          {
            "filenamePattern": "*.aytr"
          },
          {
            "filenamePattern": "*.base.ts"
          }
        ],
        "priority": "default"
      }
    ],
    "commands": [
      {
        "command": "aytr.toggleDesign",
        "title": "Toggle Design/Code View",
        "keybinding": {
          "key": "f12",
          "command": "aytr.toggleDesign"
        }
      }
    ],
    "menus": {
      "explorer/context": [
        {
          "command": "aytr.newForm",
          "when": "explorerResourceIsFolder",
          "group": "aytr"
        }
      ]
    }
  },
  "dependencies": {
    "ts-morph": "^20.0.0",
    "reflect-metadata": "^0.1.13"
  },
  "devDependencies": {
    "@types/vscode": "^1.80.0",
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0",
    "webpack": "^5.0.0"
  }
}
```

---

## Build & Production Strategy

### Tree Shaking for Design-Time Code

Use `__AYTR_DESIGN_MODE__` global constant:

```typescript
// vite.config.js or webpack.config.js
export default {
  define: {
    __AYTR_DESIGN_MODE__: process.env.NODE_ENV === 'development'
  }
}
```

### Two Runtime Packages

1. **@aytr/core** (Production): Base classes only, no metadata
2. **@aytr/studio-sdk** (Development): Full designer engine, decorators, inspector

### Component Package CLI

Create `aytr-pack` tool to bundle components:

```bash
aytr-pack ./my-component-pack --output ./dist/my-pack.aytr
```

---

## Implementation Phases

### Phase 1: Foundation
- [ ] VS Code extension boilerplate
- [ ] Custom editor provider registration
- [ ] Basic Webview setup
- [ ] File type associations

### Phase 2: Component System
- [ ] AytrBaseComponent class
- [ ] @AytrProp decorator
- [ ] PackageLoader and registry
- [ ] Base component set (AButton, APanel, AInput, ALabel)

### Phase 3: Designer UI
- [ ] React Canvas with drag-and-drop
- [ ] Component Palette
- [ ] Property Inspector
- [ ] Design/Code toggle

### Phase 4: Source Sync
- [ ] ts-morph integration
- [ ] SourceUpdater for property changes
- [ ] Component addition/removal
- [ ] Abstract method generation

### Phase 5: Layout Engine
- [ ] LayoutStrategy interfaces
- [ ] FlexEngine, AbsoluteEngine, GridEngine
- [ ] LayoutOrchestrator
- [ ] Visual snapping and guides

### Phase 6: Polish
- [ ] Error handling
- [ ] Undo/redo support
- [ ] Component marketplace integration
- [ ] Documentation

---

## Legal & Brand Safety

**Critical Requirements:**
- ❌ **NEVER** use "Delphi", "VCL", "TForm", "TButton" or any legacy terminology
- ✅ Use "Visual Component Architecture" or "RAD" instead of "Delphi-style"
- ✅ Use "A-" prefix and "Aytr" brand consistently
- ✅ All code must be original TypeScript (no Pascal conversion)

**Naming Conventions:**
- Classes: `AButton`, `APanel`, `AInput` (PascalCase with A prefix)
- Tags: `<ay-button>`, `<ay-panel>`, `<ay-input>` (kebab-case with ay- prefix)
- Files: `*.base.ts` (machine tier), `*.ts` (logic tier)
- Packages: `aytr-standard-ui`, `aytr-*` namespace

---

## Next Steps for Cursor

**Initial Prompt:**
"Please initialize a new VS Code Extension project for Aytr Studio. Use TypeScript, set up the package.json with custom editor contributions for .aytr files, create the folder structure as specified, and scaffold the basic extension entry point that registers the AytrEditorProvider."

**Follow-up Prompts:**
1. "Implement the AytrBaseComponent class and @AytrProp decorator with reflect-metadata support"
2. "Create the PackageLoader system that scans and registers component packages"
3. "Build the React-based Canvas component with drag-and-drop using @dnd-kit"
4. "Implement the SourceUpdater using ts-morph to update .base.ts files"
5. "Create the LayoutOrchestrator with FlexEngine and AbsoluteEngine implementations"

---

## Success Criteria

✅ Opening a `.aytr` file shows the visual designer
✅ Dragging AButton from palette to canvas updates the `.base.ts` file
✅ Changing properties in Inspector updates source code
✅ F12 toggles between Designer and Code view (showing implementation file)
✅ Base components load via PackageLoader system
✅ Production builds exclude all design-time metadata
✅ Developer code in `.ts` files is never overwritten by designer

---

**End of Specification**
