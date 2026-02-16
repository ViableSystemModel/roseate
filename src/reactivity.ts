import { Accessor, Setter, Effect } from './types';

// We need a way to access the current runtime context.
// Since we are decoupling, we will pass the context or use a closure.
// Here we assume the reactive primitives are created *bound* to a runtime instance.

export function createSignal<T>(
    initialValue: T,
    runtimeContext: {
        getRunningEffect: () => Effect | null;
        runInEffect: (effect: Effect, fn: () => void) => void;
    }
): [Accessor<T>, Setter<T>] {
    let value = initialValue;
    const subscriptions = new Set<Effect>();

    const read: Accessor<T> = () => {
        const running = runtimeContext.getRunningEffect();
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

export function createEffect(
    fn: () => void | (() => void),
    runtimeContext: {
        getRunningEffect: () => Effect | null;
        pushEffect: (effect: Effect) => void;
        popEffect: () => void;
    }
) {
    const effect: Effect = {
        execute: () => {
            // Cleanup dependencies from previous run
            cleanup(effect);

            runtimeContext.pushEffect(effect);
            try {
                const potentialCleanup = fn();
                if (typeof potentialCleanup === 'function') {
                    effect.cleanup = potentialCleanup;
                }
            } finally {
                runtimeContext.popEffect();
            }
        },
        dependencies: new Set(),
    };

    effect.execute();
}

function cleanup(effect: Effect) {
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
}

export function createMemo<T>(
    fn: () => T,
    runtimeContext: {
        createSignal: <S>(val: S) => [Accessor<S>, Setter<S>];
        createEffect: (fn: () => void) => void;
    }
): Accessor<T> {
    const [get, set] = runtimeContext.createSignal<T>(undefined as any);

    runtimeContext.createEffect(() => {
        set(fn());
    });

    return get;
}
