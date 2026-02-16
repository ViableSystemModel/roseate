import { TemplateResult, Runtime } from './types';
import { MARKER } from './template';

const isFunction = (val: any): val is () => any => typeof val === 'function';

export function createRender({ createEffect }: Pick<Runtime, 'createEffect'>) {

    const nodesFromValue = (value: any): Node[] => {
        if (value === null || value === undefined) {
            return [document.createTextNode('')];
        }
        if (Array.isArray(value)) {
            return value.flatMap(nodesFromValue);
        }
        if (typeof value === 'object' && 'template' in value) {
            const frag = renderToFragment(value);
            return Array.from(frag.childNodes);
        }
        return [document.createTextNode(String(value))];
    };

    const renderToFragment = (result: TemplateResult): DocumentFragment => {
        const fragment = result.template.content.cloneNode(true) as DocumentFragment;

        const walker = document.createTreeWalker(
            fragment,
            NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_COMMENT,
            null
        );

        const nodesToProcess: { node: Node, type: 'comment' | 'element' }[] = [];

        let currentNode: Node | null;
        while ((currentNode = walker.nextNode())) {
            if (currentNode.nodeType === Node.COMMENT_NODE) {
                if ((currentNode as Comment).data === 'roseate') {
                    nodesToProcess.push({ node: currentNode, type: 'comment' });
                }
            } else if (currentNode.nodeType === Node.ELEMENT_NODE) {
                const element = currentNode as Element;
                // Check if any attribute has the marker
                // Optimization: just push it, check later.
                // Or check here to avoid pushing unnecessary elements.
                if (Array.from(element.attributes).some(attr => attr.value.includes(MARKER))) {
                    nodesToProcess.push({ node: currentNode, type: 'element' });
                }
            }
        }

        let valueIndex = 0;

        nodesToProcess.forEach(({ node, type }) => {
            if (type === 'comment') {
                const comment = node as Comment;
                const value = result.values[valueIndex++];
                const parent = comment.parentNode;
                if (!parent) return;

                const anchor = document.createTextNode('');
                parent.replaceChild(anchor, comment);

                let currentNodes: Node[] = [];

                const update = (newValue: any) => {
                    const newNodes = nodesFromValue(newValue);
                    currentNodes.forEach(n => n.parentNode?.removeChild(n));
                    newNodes.forEach(n => anchor.parentNode?.insertBefore(n, anchor));
                    currentNodes = newNodes;
                };

                if (isFunction(value)) {
                    createEffect(() => update(value()));
                } else {
                    update(value);
                }
            } else {
                const element = node as Element;
                const attributes = Array.from(element.attributes);

                attributes.forEach(attr => {
                    if (attr.value.includes(MARKER)) {
                        const parts = attr.value.split(MARKER);
                        const k = parts.length - 1;
                        const valuesForAttr = result.values.slice(valueIndex, valueIndex + k);
                        valueIndex += k;

                        // Event handlers: onclick="${handler}"
                        if (attr.name.startsWith('on')) {
                            if (valuesForAttr.length === 1 && parts[0] === '' && parts[1] === '') {
                                const handler = valuesForAttr[0];
                                const eventName = attr.name.slice(2).toLowerCase();
                                element.removeAttribute(attr.name);
                                element.addEventListener(eventName, handler);
                                return;
                            }
                        }

                        // Single-value binding: attr="${value}"
                        const isSingleBinding = k === 1 && parts[0] === '' && parts[1] === '';

                        // Known DOM properties that must be set via property, not attribute
                        const DOM_PROPERTIES = ['value', 'checked', 'disabled', 'selected', 'indeterminate'];
                        const isDomProp = DOM_PROPERTIES.includes(attr.name);

                        createEffect(() => {
                            if (isSingleBinding) {
                                const val = valuesForAttr[0];
                                const resolved = isFunction(val) ? val() : val;

                                // Boolean attributes (checked, disabled, etc.)
                                if (typeof resolved === 'boolean') {
                                    if (resolved) {
                                        element.setAttribute(attr.name, '');
                                    } else {
                                        element.removeAttribute(attr.name);
                                    }
                                    // Also set as property for elements like <input>
                                    if (isDomProp) {
                                        (element as any)[attr.name] = resolved;
                                    }
                                    return;
                                }

                                // DOM properties (value, etc.) — set as property
                                if (isDomProp) {
                                    (element as any)[attr.name] = resolved;
                                    return;
                                }

                                element.setAttribute(attr.name, String(resolved));
                            } else {
                                // Multi-part binding: class="foo ${bar} baz"
                                let finalValue = '';
                                for (let i = 0; i < parts.length; i++) {
                                    finalValue += parts[i];
                                    if (i < k) {
                                        const val = valuesForAttr[i];
                                        finalValue += String(isFunction(val) ? val() : val);
                                    }
                                }
                                element.setAttribute(attr.name, finalValue);
                            }
                        });
                    }
                });
            }
        });

        return fragment;
    };

    return (result: TemplateResult, container: HTMLElement) => {
        const fragment = renderToFragment(result);
        container.appendChild(fragment);
    };
}
