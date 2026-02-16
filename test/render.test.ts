import { describe, it, expect, vi } from 'vitest';
import { createRuntime } from '../src/runtime';

/**
 * @vitest-environment jsdom
 */
describe('RoseateJS Rendering', () => {
    it('should render a simple template', () => {
        const { html, render } = createRuntime();
        const container = document.createElement('div');
        const template = html`<div>Hello</div>`;

        render(template, container);

        expect(container.innerHTML).toBe('<div>Hello</div>');
    });

    it('should update text content reactively', () => {
        const { createSignal, html, render } = createRuntime();
        const [count, setCount] = createSignal(0);
        const container = document.createElement('div');

        const template = html`<div>Count: ${count}</div>`;
        render(template, container);

        expect(container.textContent).toBe('Count: 0');

        setCount(1);
        expect(container.textContent).toBe('Count: 1');
    });

    it('should update attributes reactively', () => {
        const { createSignal, html, render } = createRuntime();
        const [cls, setCls] = createSignal('foo');
        const container = document.createElement('div');

        const template = html`<div class="${cls}"></div>`;
        render(template, container);

        const div = container.firstElementChild;
        expect(div?.getAttribute('class')).toBe('foo');

        setCls('bar');
        expect(div?.getAttribute('class')).toBe('bar');
    });

    it('should handle event listeners', () => {
        const { createSignal, html, render } = createRuntime();
        const [count, setCount] = createSignal(0);
        const container = document.createElement('div');

        const increment = () => setCount(c => c + 1);

        const template = html`<button onclick="${increment}">Click</button>`;
        render(template, container);

        const btn = container.querySelector('button');
        btn?.click();

        expect(count()).toBe(1);
    });
});
