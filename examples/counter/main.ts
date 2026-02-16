import { Roseate } from '../../src/index';

const { $signal, html, render } = Roseate.createRuntime();

function App() {
    const [count, setCount] = $signal(0);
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
