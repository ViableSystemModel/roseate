# 🌹 Roseate

**A reactive UI microlibrary I built for learning purposes**

Inspired by [SolidJS](https://www.solidjs.com/), [Lit](https://lit.dev/), and
a bit of [Svelte's runes syntax](https://svelte.dev/docs/svelte/what-are-runes),
Roseate allows you to write signals-based components without the need for a JSX
build step

## What I Learned

- **Fine-grained reactivity** — How signals, effects, and memos wire up automatic dependency tracking without a virtual DOM
- **Template caching** — How tagged template literals can parse HTML once, cache it as a `<template>` element, and clone it cheaply
- **Comment-based binding** — How `<!--markers-->` in the DOM act as anchors for reactive updates

## How It Works

RoseateJS creates an isolated **runtime** — no global state, no singletons:

```ts
import Roseate from 'roseate';

const { $signal, $effect, $computed, html, render } = Roseate.createRuntime();
```

### Signals

Reactive atoms. Read by calling, write by calling the setter:

```ts
const [count, setCount] = $signal(0);

console.log(count()); // 0
setCount(5);
console.log(count()); // 5
setCount(prev => prev + 1); // functional updates work too
```

### Effects

Automatically re-run when their dependencies change:

```ts
$effect(() => {
    console.log(`Count is now: ${count()}`);
});
// Logs immediately: "Count is now: 0"

setCount(1);
// Logs again: "Count is now: 1"
```

### Memos

Derived values that only recompute when dependencies change:

```ts
const double = $computed(() => count() * 2);
console.log(double()); // 2
```

### Templates

HTML tagged template literals with automatic caching:

```ts
const view = html`
    <div>
        <p>Count: ${count}</p>
        <button onclick="${() => setCount(c => c + 1)}">+</button>
    </div>
`;
```

The first time this runs, it creates a `<template>` element and caches it in a
`WeakMap`. Every subsequent call at the same call site reuses the cached
template — only the dynamic values change.

### Rendering

Mount a template into the DOM:

```ts
render(view, document.getElementById('app')!);
```

Signals passed into templates are automatically tracked. When they update, only
the specific text nodes or attributes they're bound to get updated — no
diffing, no re-rendering the whole tree.

## Try It

```bash
# install dependencies
pnpm install

# run the counter example
npx vite examples/counter

# run the todo example
npx vite examples/todo

# run tests
pnpm test
```

## Project Structure

```
src/
├── index.ts        # Public exports
├── render.ts       # DOM binding + reconciliation
├── runtime.ts      # Bring it all together
├── template.ts     # html tag + template caching
└── types.ts        # TypeScript interfaces

test/               # Vitest test suite
examples/
├── counter/        # Simple counter demo
└── todo/           # Todo list with per-item reactivity
```

## What This Doesn't Do

This is a learning project, not a framework. It intentionally skips:

- **Component lifecycle** (onMount, onCleanup, etc.)
- **Keyed list reconciliation** (lists re-render fully on change)
- **SSR / hydration**
- **Error boundaries**
- **Context / dependency injection**
- **Conditional rendering primitives** (Show, Switch, etc.)
