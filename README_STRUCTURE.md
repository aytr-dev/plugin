# 📁 Aytr Studio - Folder Structure

This document explains the folder structure of the Aytr Studio extension.

## Root Directory

```
aytr-studio/
├── .github/              # GitHub workflows and issue templates
├── src/                  # Extension source code
├── packages/             # Component packages (user-installable)
├── builtin/              # System packages (shipped with extension)
├── out/                  # Compiled JavaScript (generated)
├── node_modules/         # Dependencies (generated)
├── .cursorrules          # Cursor AI coding standards
├── .gitignore           # Git ignore rules
├── package.json          # Extension manifest and dependencies
├── tsconfig.json         # TypeScript configuration
└── README.md             # Project documentation
```

## Source Code (`src/`)

```
src/
├── extension.ts          # Extension entry point (activates extension)
├── providers/
│   └── AytrEditorProvider.ts  # Custom editor for .aytr files
├── core/
│   ├── AytrBaseComponent.ts   # Base class for all components
│   ├── decorators.ts           # @AytrProp decorator
│   ├── SourceUpdater.ts        # AST-based code updates
│   ├── PackageLoader.ts        # Component package loader
│   ├── layout/
│   │   └── LayoutStrategy.ts    # Layout engine interfaces
│   └── registry/
│       └── types.ts             # Type definitions
└── designer/            # React-based designer UI (Webview)
    ├── components/
    │   ├── Canvas.tsx          # Drag-and-drop canvas
    │   ├── Palette.tsx          # Component sidebar
    │   └── Inspector.tsx        # Property inspector
    ├── hooks/
    │   └── (React hooks)
    └── utils/
        └── (Utility functions)
```

## Component Packages (`packages/`)

```
packages/
└── aytr-standard-ui/    # Standard component set
    ├── manifest.json     # Package metadata
    ├── runtime/          # Production component code
    │   ├── AButton.ts
    │   ├── APanel.ts
    │   ├── AInput.ts
    │   └── ALabel.ts
    └── design/          # IDE-only metadata
        ├── AButton.editor.ts
        └── icons/
            ├── button.svg
            └── ...
```

## System Packages (`builtin/`)

```
builtin/
└── aytr-standard-ui/    # System package (cannot be uninstalled)
    └── (Same structure as packages/)
```

## Key Files

- **`src/extension.ts`**: Entry point that activates when VS Code opens a `.aytr` file
- **`src/providers/AytrEditorProvider.ts`**: Handles the custom editor webview
- **`src/core/AytrBaseComponent.ts`**: Base class that all Aytr components extend
- **`packages/aytr-standard-ui/manifest.json`**: Defines which components are available

## Development Workflow

1. **Extension Code**: Edit files in `src/`
2. **Components**: Add new components to `packages/aytr-standard-ui/`
3. **Build**: Run `npm run compile` to generate `out/` folder
4. **Test**: Press F5 in VS Code to launch Extension Development Host

---

For detailed implementation, see `CURSOR_IMPLEMENTATION_GUIDE.md`
