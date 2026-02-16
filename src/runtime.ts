import { html } from './template';
import { createRender } from './render';
import type { Accessor, Setter, Effect, Runtime } from './types';

export class Roseate implements Runtime {
    public render: ReturnType<typeof createRender>
    public html: typeof html

    constructor() {
        this.render = createRender(Roseate.createRuntime(this))
        this.html = html
    }

    private effectStack: Effect[] = [];

    private getRunningEffect() {
        return this.effectStack[this.effectStack.length - 1] || null;
    }

    private pushEffect(effect: Effect) {
        this.effectStack.push(effect);
    }

    private popEffect() {
        this.effectStack.pop();
    }

    $signal<T>(initialValue: T): [Accessor<T>, Setter<T>] {
        let value = initialValue;
        const subscriptions = new Set<Effect>();

        const read: Accessor<T> = () => {
            const running = this.getRunningEffect();
            if (running) {
                subscriptions.add(running);
                running.dependencies.add(subscriptions);
            }
            return value;
        };

        const write: Setter<T> = (newValue) => {
            if (typeof newValue === 'function') {
                value = (newValue as (prev: T) => T)(value);
            } else {
                value = newValue;
            }

            // We need to clone to avoid infinite loops if an effect triggers itself
            const effectsToRun = [...subscriptions];
            effectsToRun.forEach((effect) => effect.execute());
            return value;
        };

        return [read, write];
    }

    $effect(fn: () => (void | (() => void))) {
        const effect: Effect = {
            execute: () => {
                // Cleanup dependencies from previous run
                // Remove this effect from all its dependencies (signals)
                effect.dependencies.forEach((subs) => {
                    subs.delete(effect);
                });
                effect.dependencies.clear();
                // Run user-defined cleanup if any
                if (effect.cleanup) {
                    effect.cleanup();
                    effect.cleanup = undefined;
                }

                this.pushEffect(effect);
                try {
                    const potentialCleanup = fn();
                    if (typeof potentialCleanup === 'function') {
                        effect.cleanup = potentialCleanup;
                    }
                } finally {
                    this.popEffect();
                }
            },
            dependencies: new Set(),
        };

        effect.execute();
    }

    $computed<T>(fn: () => T): Accessor<T> {
        // undefined is okay here because value will be immediately overwritten
        const [get, set] = this.$signal<T>(undefined as any);

        this.$effect(() => {
            set(fn());
        });

        return get;
    }

    /** Javascript this-binding bs */
    static createRuntime(runtime?: Runtime): Runtime {
        runtime = runtime || new Roseate();
        return {
            $signal: runtime.$signal.bind(runtime),
            $effect: runtime.$effect.bind(runtime),
            $computed: runtime.$computed.bind(runtime),
            html: runtime.html,
            render: runtime.render,
        };
    }
}
