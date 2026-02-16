import { createRuntime } from '../../src/index';

const { createSignal, html, render } = createRuntime();

function App() {
    const [count, setCount] = createSignal(0);
    const increment = () => setCount((c) => c + 1);
    const decrement = () => setCount((c) => c - 1);

    return html`
        <div style="font-family: sans-serif; text-align: center; margin-top: 50px;">
            <h1>RoseateJS Counter</h1>
            <p>Count: ${count}</p>
            <button onclick="${decrement}">-</button>
            <button onclick="${increment}">+</button>
        </div>
    `;
};

const appContainer = document.getElementById('app');
if (appContainer) {
    render(App(), appContainer);
}
