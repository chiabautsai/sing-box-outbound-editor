// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
	// Add this namespace declaration
	namespace svelte.JSX {
		interface HTMLAttributes<T> {
			// This is the fix for the 'on:sort' event from the sortable action
			'on:sort'?: (event: CustomEvent<{ oldIndex: number; newIndex: number }>) => void;

			// NEW: This is the fix for the 'on:filedrop' event from the droppable action
			'on:filedrop'?: (event: CustomEvent<{ content: string }>) => void;
		}
	}
}

export { };
