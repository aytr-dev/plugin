// Aytr Studio Extension Entry Point

import * as vscode from 'vscode';
import { AytrEditorProvider } from './providers/AytrEditorProvider';

export function activate(context: vscode.ExtensionContext) {
    console.log('Aytr Studio extension is now active!');

    context.subscriptions.push(AytrEditorProvider.register(context));
}

export function deactivate() {
    // Cleanup
}
