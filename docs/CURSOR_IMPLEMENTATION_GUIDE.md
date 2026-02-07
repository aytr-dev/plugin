# 🚀 Aytr Studio - Cursor Implementation Guide

This guide provides step-by-step prompts you can use with Cursor to build Aytr Studio incrementally.

## Phase 1: Extension Foundation

### Step 1.1: Initialize VS Code Extension

**Prompt for Cursor:**
```
Create a new VS Code extension project with TypeScript. Set up package.json with:
- Extension name: "aytr-studio"
- Display name: "Aytr Studio"
- Repository: "github.com/aytr-dev/aytr-studio"
- Custom editor contribution for .aytr files with viewType "aytr.designer"
- F12 command to toggle design/code view
- Activation event: "onCustomEditor:aytr.designer"

Create the basic folder structure:
- src/extension.ts (entry point)
- src/providers/AytrEditorProvider.ts (custom editor)
- src/core/ (for core engine)
- src/designer/ (for React UI)
- packages/ (for components)
- builtin/ (for system packages)
- .github/workflows/ (for CI/CD)

Use the .cursorrules file for brand and coding standards.
```

### Step 1.2: Basic Custom Editor Provider

**Prompt for Cursor:**
```
Implement AytrEditorProvider class that:
1. Extends vscode.CustomTextEditorProvider
2. Registers for viewType "aytr.designer"
3. Creates a WebviewPanel with React app
4. Sets up postMessage communication between webview and extension
5. Handles 'add_component' and 'update_property' messages

The webview should load a basic HTML page that will host the React designer.
```

## Phase 2: Component System

### Step 2.1: Base Component Class

**Prompt for Cursor:**
```
Create src/core/AytrBaseComponent.ts:
- Abstract class extending HTMLElement
- Shadow DOM attachment in constructor
- designMode property to disable interactions during design
- setProperty method for Property Inspector updates
- Abstract render() method

All Aytr components will extend this class.
```

### Step 2.2: Property Decorator

**Prompt for Cursor:**
```
Create src/core/decorators.ts with:
1. PropMetadata interface (label, type, category, options)
2. @AytrProp decorator that uses reflect-metadata
3. Guard with __AYTR_DESIGN_MODE__ for tree-shaking
4. Store metadata using Reflect.defineMetadata

Add reflect-metadata to package.json dependencies.
```

### Step 2.3: Package Loader

**Prompt for Cursor:**
```
Create src/core/PackageLoader.ts:
- Scans packages/ and builtin/ directories
- Reads manifest.json from each package
- Dynamically imports runtime components
- Registers custom elements
- Builds component registry for palette
- Handles system vs user package distinction

Create types in src/core/registry/types.ts for AthrPackage and AthrComponentMetadata.
```

## Phase 3: Base Components

### Step 3.1: AButton Component

**Prompt for Cursor:**
```
Create packages/aytr-standard-ui/runtime/AButton.ts:
- Extends AytrBaseComponent
- Uses @AytrProp for: caption (string), enabled (boolean), theme (enum: Primary/Secondary/Danger)
- Renders button in shadow DOM
- Registers as 'ay-button' custom element
- Handles design mode (cursor: move when in design mode)

Create packages/aytr-standard-ui/design/AButton.editor.ts:
- Exports property metadata for Property Inspector
- Defines icon path and category
```

### Step 3.2: APanel Component

**Prompt for Cursor:**
```
Create packages/aytr-standard-ui/runtime/APanel.ts:
- Extends AytrBaseComponent
- Supports layout-strategy attribute (flex, absolute, grid)
- Renders slot for child components
- Applies layout engine styles based on strategy
- Registers as 'ay-panel' custom element
```

### Step 3.3: Component Manifest

**Prompt for Cursor:**
```
Create packages/aytr-standard-ui/manifest.json:
- Package ID: "aytr.standard.ui"
- Name: "Standard UI Components"
- isSystem: true
- List AButton, APanel, AInput, ALabel components
- Define runtime and design paths for each
```

## Phase 4: Designer UI

### Step 4.1: React Setup

**Prompt for Cursor:**
```
Set up React in src/designer/:
- Install React, ReactDOM, @dnd-kit/core, @dnd-kit/sortable
- Create index.tsx entry point
- Set up webpack config to bundle React app
- Create basic Canvas component that renders Web Components
- Set up postMessage to send component changes to extension
```

### Step 4.2: Component Palette

**Prompt for Cursor:**
```
Create src/designer/components/Palette.tsx:
- Reads component registry from PackageLoader
- Displays components organized by category
- Shows icons and names
- Implements drag-and-drop source using @dnd-kit
- Sends 'add_component' message when dropped on canvas
```

### Step 4.3: Property Inspector

**Prompt for Cursor:**
```
Create src/designer/components/Inspector.tsx:
- Receives selected component from Canvas
- Reads @AytrProp metadata using reflect-metadata
- Renders property grid organized by category
- Input fields for string/number/boolean/enum types
- Sends 'update_property' message on change
- Updates component via setProperty method
```

### Step 4.4: Canvas with Drag-and-Drop

**Prompt for Cursor:**
```
Create src/designer/components/Canvas.tsx:
- Uses @dnd-kit for drag-and-drop
- Renders ay-* Web Components in design mode
- Wraps components in DesignFrame for selection
- Shows selection handles and alignment guides
- Calculates snap points for alignment
- Handles component placement (absolute coordinates or flex index)
- Sends placement data to extension via postMessage
```

## Phase 5: Source Code Sync

### Step 5.1: Source Updater with ts-morph

**Prompt for Cursor:**
```
Create src/core/SourceUpdater.ts using ts-morph:
- updateBaseProperty: Updates property values in .base.ts files
- addComponent: Adds component to template string in base class
- addAbstractMethod: Adds abstract method to base class and interface
- updateImplementationStub: Adds method stub to .ts file (if doesn't exist)
- Preserves formatting and comments
- Never overwrites existing developer code

Install ts-morph as dependency.
```

### Step 5.2: Connect Designer to Source

**Prompt for Cursor:**
```
In AytrEditorProvider, connect postMessage handlers to SourceUpdater:
- On 'add_component': Call addComponent with placement data
- On 'update_property': Call updateBaseProperty
- On 'add_event': Call addAbstractMethod and updateImplementationStub
- Save files after updates
- Notify webview of successful updates
```

## Phase 6: Layout Engine

### Step 6.1: Layout Strategy Interfaces

**Prompt for Cursor:**
```
Create src/core/layout/LayoutStrategy.ts:
- ILayoutEngine interface (name, getContainerStyles, getItemStyles)
- LayoutProps interface (align, padding, gap)
- Create FlexEngine, AbsoluteEngine, GridEngine classes
- Each engine implements ILayoutEngine
- FlexEngine maps align values to flexbox properties
- AbsoluteEngine uses top/left positioning
```

### Step 6.2: Layout Orchestrator

**Prompt for Cursor:**
```
Create src/designer/utils/LayoutOrchestrator.ts:
- calculatePlacement: Determines where component should be placed
- Consults target container's layout-strategy
- For flex: Calculates insertion index
- For absolute: Calculates x/y coordinates
- For grid: Calculates cell position
- Returns placement data for SourceUpdater
```

## Phase 7: Design/Code Toggle

### Step 7.1: Toggle Command

**Prompt for Cursor:**
```
Implement F12 toggle command:
- When in Designer view: Opens corresponding .ts implementation file
- When in Code view: Opens .aytr file in Designer
- Tracks current mode in extension context
- Updates webview visibility based on mode
- Shows implementation file, NOT base file, in code view
```

## Phase 8: Polish & Testing

### Step 8.1: Error Handling

**Prompt for Cursor:**
```
Add error handling throughout:
- Try-catch in SourceUpdater with user-friendly messages
- Validate component packages on load
- Handle missing files gracefully
- Show error notifications in VS Code
- Log errors to output channel
```

### Step 8.2: Build Configuration

**Prompt for Cursor:**
```
Set up build system:
- TypeScript compilation with strict mode
- Webpack for bundling React designer
- Define __AYTR_DESIGN_MODE__ for tree-shaking
- Separate production and development builds
- VS Code extension packaging
```

## Testing Checklist

After each phase, test:

- [ ] Extension activates when opening .aytr file
- [ ] Webview loads and displays designer
- [ ] Components appear in palette
- [ ] Drag-and-drop works on canvas
- [ ] Property Inspector shows selected component
- [ ] Source code updates when making changes
- [ ] F12 toggles between design and code
- [ ] Base components render correctly
- [ ] Layout strategies work (flex, absolute)

## Next Steps After MVP

1. Add more base components (AInput, ALabel, etc.)
2. Implement undo/redo
3. Add component marketplace
4. Create packaging tool (aytr-pack CLI)
5. Add unit tests
6. Write documentation
7. Set up CI/CD

---

**Use these prompts sequentially with Cursor to build Aytr Studio step by step.**
