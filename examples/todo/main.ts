import { createRuntime } from '../../src/index';

const { createSignal, html, render } = createRuntime();

// We need a simple ID generator
let idCounter = 0;

interface Todo {
    id: number;
    text: string;
    completed: () => boolean;
    setCompleted: (v: boolean) => void;
}

function TodoApp() {
    const [todos, setTodos] = createSignal<Todo[]>([]);
    const [inputValue, setInputValue] = createSignal('');

    const addTodo = (e: Event) => {
        e.preventDefault();
        if (!inputValue().trim()) return;

        // Create a signal for the 'completed' state of the new item
        const [completed, setCompleted] = createSignal(false);

        const newTodo: Todo = {
            id: ++idCounter,
            text: inputValue(),
            completed,
            setCompleted
        };

        setTodos([...todos(), newTodo]);
        setInputValue('');
    };

    const removeTodo = (id: number) => {
        setTodos(todos().filter(t => t.id !== id));
    };

    const handleInput = (e: Event) => {
        const target = e.target as HTMLInputElement;
        setInputValue(target.value);
    };

    return html`
        <div>
            <h1>RoseateJS Todo List</h1>
            <form onsubmit="${addTodo}">
                <input
                    type="text"
                    value="${inputValue}"
                    oninput="${handleInput}"
                    placeholder="Add a todo..."
                />
                <button type="submit">Add</button>
            </form>

            <ul>
                ${() => todos().map((todo) => TodoItem({ todo, removeTodo }))}
            </ul>
        </div>
    `;
}

function TodoItem({ todo, removeTodo }: { todo: Todo, removeTodo: (id: number) => void }) {
    const toggle = () => todo.setCompleted(!todo.completed());
    const remove = () => removeTodo(todo.id);

    return html`
        <li class="todo-item">
            <input
                type="checkbox"
                checked="${todo.completed}"
                onchange="${toggle}"
            />
            <span
                class="${() => (todo.completed() ? 'completed' : '')}"
                onclick="${toggle}"
                style="cursor: pointer;"
            >
                ${todo.text}
            </span>
            <button onclick="${remove}">Delete</button>
        </li>
    `;
}

const appContainer = document.getElementById('app');
if (appContainer) {
    render(TodoApp(), appContainer);
}
