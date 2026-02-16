import { createSignal as internalCreateSignal, createEffect as internalCreateEffect, createMemo as internalCreateMemo } from './reactivity';
import { html } from './template';
import { createRender } from './render';
import { Effect, Runtime, Accessor, Setter } from './types';

export function createRuntime(): Runtime {
    const effectStack: Effect[] = [];

    const context = {
        getRunningEffect: () => effectStack[effectStack.length - 1] || null,
        pushEffect: (effect: Effect) => effectStack.push(effect),
        popEffect: () => effectStack.pop(),
        runInEffect: (effect: Effect, fn: () => void) => {
            effectStack.push(effect);
            try {
                fn();
            } finally {
                effectStack.pop();
            }
        }
    };

    const createSignal = <T>(initialValue: T): [Accessor<T>, Setter<T>] => {
        return internalCreateSignal(initialValue, context);
    };

    const createEffect = (fn: () => void | (() => void)) => {
        internalCreateEffect(fn, context);
    };

    const createMemo = <T>(fn: () => T): Accessor<T> => {
        return internalCreateMemo(fn, { createSignal, createEffect });
    };

    const render = createRender({ createEffect });

    return {
        createSignal,
        createEffect,
        createMemo,
        html,
        render
    };
}
