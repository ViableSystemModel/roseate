import { describe, it, expect, vi } from 'vitest';
import { Roseate } from '../src/runtime';

describe('RoseateJS Reactivity', () => {
    it('should create separate runtimes', () => {
        const r1 = Roseate.createRuntime();
        const r2 = Roseate.createRuntime();
        expect(r1).not.toBe(r2);
    });

    it('should handle basic signal read/write', () => {
        const { $signal } = Roseate.createRuntime();
        const [count, setCount] = $signal(0);
        expect(count()).toBe(0);
        setCount(1);
        expect(count()).toBe(1);
    });

    it('should trigger effects on signal change', () => {
        const { $signal, $effect } = Roseate.createRuntime();
        const [count, setCount] = $signal(0);

        let effectBlockCalls = 0;
        let value = 0;

        $effect(() => {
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
        const { $signal, $computed } = Roseate.createRuntime();
        const [count, setCount] = $signal(1);
        const double = $computed(() => count() * 2);

        expect(double()).toBe(2);
        setCount(2);
        expect(double()).toBe(4);
    });

    it('should properly cleanup dependencies', () => {
        const { $signal, $effect } = Roseate.createRuntime();
        const [a, setA] = $signal(true);
        const [b, setB] = $signal('B');
        const [c, setC] = $signal('C');

        let result = '';
        const fn = vi.fn();

        $effect(() => {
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
        const { $signal, $effect } = Roseate.createRuntime();
        const [count, setCount] = $signal(0);
        let outerConfig = 0;
        let innerConfig = 0;

        $effect(() => {
            outerConfig++;
            $effect(() => {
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
