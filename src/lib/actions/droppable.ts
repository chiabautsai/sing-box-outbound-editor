export function droppable(node: HTMLElement) {
	let activeClass = 'drop-active';

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
		node.classList.add(activeClass);
	}

	function handleDragLeave(e: DragEvent) {
		e.preventDefault();
		node.classList.remove(activeClass);
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		node.classList.remove(activeClass);

		if (!e.dataTransfer) return;

		const file = e.dataTransfer.files[0];
		if (file) {
			// Ensure it's a JSON file
			if (file.type !== 'application/json') {
				// We can dispatch an error event or just alert the user
				alert('Invalid file type. Please drop a JSON file.');
				return;
			}

			const reader = new FileReader();
			reader.onload = (readEvent) => {
				if (readEvent.target?.result) {
					// Dispatch a custom event with the file content
					node.dispatchEvent(
						new CustomEvent('filedrop', {
							detail: { content: readEvent.target.result as string }
						})
					);
				}
			};
			reader.readAsText(file);
		}
	}

	// Attach event listeners
	node.addEventListener('dragover', handleDragOver);
	node.addEventListener('dragleave', handleDragLeave);
	node.addEventListener('drop', handleDrop);

	// Return a destroy method to clean up when the element is removed
	return {
		destroy() {
			node.removeEventListener('dragover', handleDragOver);
			node.removeEventListener('dragleave', handleDragLeave);
			node.removeEventListener('drop', handleDrop);
		}
	};
}