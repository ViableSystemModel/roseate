import { TemplateResult } from './types';

// We use a WeakMap to cache templates based on the template strings array (which is unique per call site)
const templateCache = new WeakMap<TemplateStringsArray, HTMLTemplateElement>();

export const MARKER = "<!--roseate-->";

export function html(strings: TemplateStringsArray, ...values: any[]): TemplateResult {
    let template = templateCache.get(strings);

    if (!template) {
        template = document.createElement('template');
        // We join the strings with our marker.
        // When parsed as HTML:
        // - In text content, this becomes a Comment node.
        // - In attributes (e.g. class="..."), this becomes the string "<!--roseate-->".
        template.innerHTML = strings.join(MARKER);
        templateCache.set(strings, template);
    }

    return {
        template,
        values
    };
}
