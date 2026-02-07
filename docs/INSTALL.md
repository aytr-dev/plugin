# 📦 Installing Aytr Studio Extension

## Prerequisites

- **Node.js** 20+ installed
- **VS Code** or **Cursor** installed
- **npm** or **yarn** installed

## Installation Methods

### Method 1: VS Code Marketplace (Easiest - When Published)

Once published to the marketplace:

1. Open VS Code or Cursor
2. Press `Ctrl+Shift+X` (Windows/Linux) or `Cmd+Shift+X` (Mac) to open Extensions
3. Search for "Aytr Studio"
4. Click **Install**
5. Reload the window when prompted

**That's it!** The extension is now installed.

---

### Method 2: Install from Local Development (For Testing)

If you're developing the extension or want to test the latest version:

#### Quick Install (VS Code)
```bash
cd plugin
npm install
npm run install-extension
```

#### Quick Install (Cursor)
```bash
cd plugin
npm install
npm run install-extension-cursor
```

This will:
1. ✅ Compile TypeScript
2. ✅ Package the extension (.vsix)
3. ✅ Install it automatically

---

### Method 3: Manual Installation from .vsix File

#### Step 1: Build the Extension

```bash
cd plugin
npm install
npm run package
```

This creates a file like `aytr-studio-0.1.0.vsix` in the `plugin/` directory.

#### Step 2: Install the .vsix File

**Option A: Command Line (VS Code)**
```bash
code --install-extension aytr-studio-*.vsix
```

**Option B: Command Line (Cursor)**
```bash
cursor --install-extension aytr-studio-*.vsix
```

**Option C: GUI Method**
1. Open VS Code/Cursor
2. Go to Extensions view (`Ctrl+Shift+X` / `Cmd+Shift+X`)
3. Click the `...` menu (top right)
4. Select **"Install from VSIX..."**
5. Browse to the `aytr-studio-*.vsix` file
6. Click Install

---

### Method 4: Development Mode (For Extension Development)

If you're actively developing the extension:

1. Open the `plugin/` folder in VS Code/Cursor
2. Press `F5` to launch Extension Development Host
3. A new window opens with the extension loaded
4. Test your changes in the new window

**Note:** Changes require reloading the Extension Development Host window.

---

## Verifying Installation

After installation:

1. Open VS Code/Cursor
2. Go to Extensions view
3. Search for "Aytr Studio"
4. You should see it listed as **Installed**

Or test it:
1. Create a new file: `test.aytr`
2. The file should open in the Aytr Designer view

---

## Troubleshooting

### Extension Not Appearing

- **Reload Window**: `Ctrl+R` (Windows/Linux) or `Cmd+R` (Mac)
- **Check Output**: View → Output → Select "Aytr Studio" from dropdown
- **Check Developer Console**: Help → Toggle Developer Tools

### Build Errors

```bash
# Make sure dependencies are installed
cd plugin
npm install

# Clean and rebuild
rm -rf out node_modules
npm install
npm run compile
```

### Installation Fails

- Make sure VS Code/Cursor is closed before installing via command line
- Check that the .vsix file was created successfully
- Try the GUI method (Install from VSIX...)

### Extension Doesn't Load

- Check VS Code/Cursor version (requires 1.80.0+)
- Verify Node.js version (requires 20+)
- Check the extension's output panel for errors

---

## Uninstalling

### From Marketplace Version
1. Go to Extensions
2. Find "Aytr Studio"
3. Click Uninstall

### From .vsix Installation
```bash
# VS Code
code --uninstall-extension aytr.aytr-studio

# Cursor
cursor --uninstall-extension aytr.aytr-studio
```

---

## Next Steps

After installation:
- See [README.md](README.md) for usage instructions
- Check [CONTRIBUTING.md](CONTRIBUTING.md) if you want to contribute
- Read [AYTR_STUDIO_SPEC.md](AYTR_STUDIO_SPEC.md) for technical details
