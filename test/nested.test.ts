import { describe, it, expect } from 'vitest';
import { Roseate } from '../src/runtime';

/**
 * @vitest-environment jsdom
 */
describe('RoseateJS Nested Rendering', () => {
    it('should render nested templates', () => {
        const { html, render } = Roseate.createRuntime();
        const container = document.createElement('div');

        const child = html`<span>Child</span>`;
        const parent = html`<div>${child}</div>`;

        render(parent, container);

        expect(container.innerHTML).toBe('<div><span>Child</span></div>');
    });

    it('should render arrays of strings', () => {
        const { html, render } = Roseate.createRuntime();
        const container = document.createElement('div');

        const items = ['A', 'B', 'C'];
        const template = html`<ul>${items}</ul>`;

        render(template, container);

        expect(container.innerHTML).toBe('<ul>ABC</ul>');
    });

    it('should render arrays of templates', () => {
        const { html, render } = Roseate.createRuntime();
        const container = document.createElement('div');

        const items = ['A', 'B'];
        const template = html`<ul>${items.map(i => html`<li>${i}</li>`)}</ul>`;

        render(template, container);

        expect(container.innerHTML).toBe('<ul><li>A</li><li>B</li></ul>');
    });

    it('should update arrays reactively', () => {
        const { $signal, html, render } = Roseate.createRuntime();
        const [items, setItems] = $signal(['A']);
        const container = document.createElement('div');

        const template = html`<ul>${$signal(() => items().map(i => html`<li>${i}</li>`))[0]}</ul>`;
        // Note: The signal usage inside template might need to be wrapped or the map itself is reactive if accessed.
        // In our current implementation, we pass the signal itself.

        const listTemplate = html`<ul>${() => items().map(i => html`<li>${i}</li>`)}</ul>`;

        render(listTemplate, container);
        expect(container.innerHTML).toBe('<ul><li>A</li></ul>');

        setItems(['A', 'B']);
        expect(container.innerHTML).toBe('<ul><li>A</li><li>B</li></ul>');
    });
});
