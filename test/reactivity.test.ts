import { describe, it, expect, vi } from 'vitest';
import { createRuntime } from '../src/runtime';

describe('RoseateJS Reactivity', () => {
    it('should create separate runtimes', () => {
        const r1 = createRuntime();
        const r2 = createRuntime();
        expect(r1).not.toBe(r2);
    });

    it('should handle basic signal read/write', () => {
        const { createSignal } = createRuntime();
        const [count, setCount] = createSignal(0);
        expect(count()).toBe(0);
        setCount(1);
        expect(count()).toBe(1);
    });

    it('should trigger effects on signal change', () => {
        const { createSignal, createEffect } = createRuntime();
        const [count, setCount] = createSignal(0);

        let effectBlockCalls = 0;
        let value = 0;

        createEffect(() => {
            effectBlockCalls++;
            value = count();
        });

        expect(effectBlockCalls).toBe(1);
        expect(value).toBe(0);

        setCount(1);
        expect(effectBlockCalls).toBe(2);
        expect(value).toBe(1);
    });

    it('should handle memos', () => {
        const { createSignal, createMemo } = createRuntime();
        const [count, setCount] = createSignal(1);
        const double = createMemo(() => count() * 2);

        expect(double()).toBe(2);
        setCount(2);
        expect(double()).toBe(4);
    });

    it('should properly cleanup dependencies', () => {
        const { createSignal, createEffect } = createRuntime();
        const [a, setA] = createSignal(true);
        const [b, setB] = createSignal('B');
        const [c, setC] = createSignal('C');

        let result = '';
        const fn = vi.fn();

        createEffect(() => {
            fn();
            result = a() ? b() : c();
        });

        expect(result).toBe('B');
        expect(fn).toHaveBeenCalledTimes(1);

        // Dependencies should be [a, b]

        // Change b, should trigger
        setB('B2');
        expect(result).toBe('B2');
        expect(fn).toHaveBeenCalledTimes(2);

        // Change a to false, switching dependency to c
        setA(false); // result -> c() ('C')
        expect(result).toBe('C');
        expect(fn).toHaveBeenCalledTimes(3);

        // Now changing b should NOT trigger effect because it's not a dependency anymore
        setB('B3');
        expect(result).toBe('C');
        expect(fn).toHaveBeenCalledTimes(3);

        // Changing c SHOULD trigger
        setC('C2');
        expect(result).toBe('C2');
        expect(fn).toHaveBeenCalledTimes(4);
    });

    it('should allow nested effects', () => {
        const { createSignal, createEffect } = createRuntime();
        const [count, setCount] = createSignal(0);
        let outerConfig = 0;
        let innerConfig = 0;

        createEffect(() => {
            outerConfig++;
            createEffect(() => {
                innerConfig++;
                count();
            });
        });

        expect(outerConfig).toBe(1);
        expect(innerConfig).toBe(1);

        setCount(1);
        // Outer should NOT run, only inner
        expect(outerConfig).toBe(1);
        expect(innerConfig).toBe(2);
    });
});
