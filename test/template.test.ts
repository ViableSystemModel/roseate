import { describe, it, expect } from 'vitest';
import { html, MARKER } from '../src/template';

describe('RoseateJS Templating', () => {
    it('should create a template element', () => {
        const result = html`<div>Hello</div>`;
        expect(result.template).toBeInstanceOf(window.HTMLTemplateElement);
        expect(result.template.innerHTML).toBe('<div>Hello</div>');
        expect(result.values).toHaveLength(0);
    });

    it('should handle values', () => {
        const name = 'World';
        const result = html`<div>Hello ${name}</div>`;
        expect(result.template.innerHTML).toContain(MARKER);
        expect(result.values).toEqual(['World']);
    });

    it('should cache templates', () => {
        const getTemplate = () => html`<div>Same</div>`;
        const r1 = getTemplate();
        const r2 = getTemplate();
        expect(r1.template).toBe(r2.template);
    });

    it('should handle attributes', () => {
        const cls = 'my-class';
        const result = html`<div class="${cls}"></div>`;
        // Check if marker is present in the attribute value
        // Note: innerHTML might serialize differently, but marker should be there
        expect(result.template.innerHTML).toContain(`class="${MARKER}"`);
        // Or checking explicit structure if possible
        const div = result.template.content.firstElementChild;
        expect(div).not.toBeNull();
        // Browsers might decode entities, but marker "<!--roseate-->" in attribute should stay as string
        expect(div?.getAttribute('class')).toBe(MARKER);
    });
});
