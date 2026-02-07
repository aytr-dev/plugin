// AButton component - Base button component
// This file will be implemented during Phase 3 of development

import { AytrBaseComponent } from '../../src/core/AytrBaseComponent';
import { AytrProp } from '../../src/core/decorators';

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
