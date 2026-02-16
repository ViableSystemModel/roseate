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
    createSignal: <T>(initialValue: T) => [Accessor<T>, Setter<T>];
    createEffect: (fn: () => void | (() => void)) => void;
    createMemo: <T>(fn: () => T) => Accessor<T>;
    // Templating & Rendering
    html: (strings: TemplateStringsArray, ...values: any[]) => TemplateResult;
    render: (template: TemplateResult, container: HTMLElement) => void;
}

export interface TemplateResult {
    template: HTMLTemplateElement;
    values: any[];
}
