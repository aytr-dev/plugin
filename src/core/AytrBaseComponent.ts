// Base class for all Aytr components
// This file will be implemented during Phase 2 of development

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
