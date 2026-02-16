import { createRender } from "./render";
import { html } from "./template";

export interface Signal<T> {
    (): T;
    (newValue: T): T; // For read/write signals if we want a single function (optional, but solid uses tuple)
}

export type Accessor<T> = () => T;
export type Setter<T> = (newValue: T | ((prev: T) => T)) => T;

export interface Effect {
    execute: () => void;
    dependencies: Set<Set<Effect>>;
    cleanup?: () => void;
}

export interface Runtime {
    $signal: <T>(initialValue: T) => [Accessor<T>, Setter<T>];
    $effect: (fn: () => (void | (() => void))) => void;
    $computed: <T>(fn: () => T) => Accessor<T>;
    html: typeof html;
    render: ReturnType<typeof createRender>;
}

export interface TemplateResult {
    template: HTMLTemplateElement;
    values: any[];
}
