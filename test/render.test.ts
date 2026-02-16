import { describe, it, expect } from 'vitest';
import { Roseate } from '../src/runtime';

/**
 * @vitest-environment jsdom
 */
describe('RoseateJS Rendering', () => {
    it('should render a simple template', () => {
        const { html, render } = Roseate.createRuntime();
        const container = document.createElement('div');
        const template = html`<div>Hello</div>`;

        render(template, container);

        expect(container.innerHTML).toBe('<div>Hello</div>');
    });

    it('should update text content reactively', () => {
        const { $signal, html, render } = Roseate.createRuntime();
        const [count, setCount] = $signal(0);
        const container = document.createElement('div');

        const template = html`<div>Count: ${count}</div>`;
        render(template, container);

        expect(container.textContent).toBe('Count: 0');

        setCount(1);
        expect(container.textContent).toBe('Count: 1');
    });

    it('should update attributes reactively', () => {
        const { $signal, html, render } = Roseate.createRuntime();
        const [cls, setCls] = $signal('foo');
        const container = document.createElement('div');

        const template = html`<div class="${cls}"></div>`;
        render(template, container);

        const div = container.firstElementChild;
        expect(div?.getAttribute('class')).toBe('foo');

        setCls('bar');
        expect(div?.getAttribute('class')).toBe('bar');
    });

    it('should handle event listeners', () => {
        const { $signal, html, render } = Roseate.createRuntime();
        const [count, setCount] = $signal(0);
        const container = document.createElement('div');

        const increment = () => setCount(c => c + 1);

        const template = html`<button onclick="${increment}">Click</button>`;
        render(template, container);

        const btn = container.querySelector('button');
        btn?.click();

        expect(count()).toBe(1);
    });
});
