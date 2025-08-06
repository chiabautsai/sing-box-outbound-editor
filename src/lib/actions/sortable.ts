import Sortable from 'sortablejs';

// Define a custom event for when sorting is complete
type SortableEvent = CustomEvent<{ oldIndex: number; newIndex: number }>;

/**
 * A Svelte action that makes a list drag-and-drop sortable.
 * Dispatches a `sort` custom event with { oldIndex, newIndex } when an item is moved.
 */
export function sortable(node: HTMLElement) {
	const sortableInstance = new Sortable(node, {
		animation: 150,
		ghostClass: 'bg-blue-100', // A class to style the placeholder
		handle: '.cursor-grab', // The element that can be used to drag
		onEnd: (evt) => {
			if (evt.oldIndex === undefined || evt.newIndex === undefined) return;
			
			// Dispatch a custom event so the parent component knows to update its data
			node.dispatchEvent(
				new CustomEvent('sort', {
					detail: {
						oldIndex: evt.oldIndex,
						newIndex: evt.newIndex
					}
				}) as SortableEvent
			);
		}
	});

	return {
		destroy() {
			sortableInstance.destroy();
		}
	};
}