// ALabel component - Display text label

import { AytrBaseComponent } from '../../src/core/AytrBaseComponent';
import { AytrProp } from '../../src/core/decorators';

export class ALabel extends AytrBaseComponent {
    @AytrProp({ label: 'Text', type: 'string', category: 'Visual' })
    public text: string = '';

    render() {
        this.root.innerHTML = `
            <style>
                span {
                    display: inline-block;
                    padding: 4px 0;
                    font-family: inherit;
                    font-size: inherit;
                }
            </style>
            <span>${escapeHtml(this.text)}</span>
        `;
    }
}

function escapeHtml(s: string): string {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
}

customElements.define('ay-label', ALabel);
