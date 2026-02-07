#!/usr/bin/env node

/**
 * Install extension script
 * Finds the .vsix file and installs it
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function main() {
    const currentDir = process.cwd();
    const editor = process.argv[2] || 'code'; // 'code' or 'cursor'
    
    // Find .vsix file
    const files = fs.readdirSync(currentDir).filter(f => f.endsWith('.vsix'));
    
    if (files.length === 0) {
        log('❌ No .vsix file found. Run "npm run package" first.', 'red');
        process.exit(1);
    }
    
    // Use the most recent .vsix file
    const vsixFile = files.sort().reverse()[0];
    const vsixPath = path.join(currentDir, vsixFile);
    
    log(`📦 Installing ${vsixFile}...`, 'cyan');
    
    try {
        execSync(`${editor} --install-extension "${vsixPath}"`, {
            stdio: 'inherit',
        });
        log(`✅ Extension installed successfully!`, 'green');
        log(`\n   Please reload VS Code/Cursor (Ctrl+R / Cmd+R)`, 'cyan');
    } catch (error) {
        log(`❌ Installation failed. Make sure ${editor} is in your PATH.`, 'red');
        log(`\n   You can also install manually:`, 'yellow');
        log(`   1. Open VS Code/Cursor`, 'yellow');
        log(`   2. Go to Extensions (Ctrl+Shift+X)`, 'yellow');
        log(`   3. Click "..." menu → "Install from VSIX..."`, 'yellow');
        log(`   4. Select: ${vsixPath}`, 'yellow');
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}

module.exports = { main };
