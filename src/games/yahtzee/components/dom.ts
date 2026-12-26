/** Minimal DOM builders shared by the yahtzee render functions. */

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of children) node.append(child);
  return node;
}

export function button(label: string, className: string): HTMLButtonElement {
  const node = h('button', className, label);
  node.type = 'button';
  return node;
}