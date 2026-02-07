// Property decorator for exposing component properties to the Property Inspector
// This file will be implemented during Phase 2 of development

import 'reflect-metadata';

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
