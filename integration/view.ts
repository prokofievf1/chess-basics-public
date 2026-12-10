export * from '../upstream/ui/lib/src/view/snabbdomElements';
export { bind, onInsert } from '../upstream/ui/lib/src/view/snabbdom';
export const confirm = (question: string) => Promise.resolve(window.confirm(question));
