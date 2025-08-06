<script lang="ts">
	import { createEventDispatcher, getContext } from 'svelte';
	import type { CustomSelector, ProviderNode } from '$lib/types/singbox';
	import type { Writable } from 'svelte/store';

	export let selector: CustomSelector | null;

	// Get the provider nodes store to dynamically generate the list of available members
	const providerNodesStore = getContext<Writable<ProviderNode[]>>('providerNodesStore');

	const dispatch = createEventDispatcher();

	let localSelector: CustomSelector;
	if (selector) {
		localSelector = JSON.parse(JSON.stringify(selector));
	} else {
		localSelector = { tag: '', members: [] };
	}

	// Dynamically generate the list of all possible selector members
	let availableMembers: string[] = [];
	providerNodesStore.subscribe(nodes => {
		availableMembers = ['select', ...nodes.map(n => `${n.providerName}-select`)];
	});

	function handleSave() {
		if (!localSelector.tag) {
			alert('Tag name cannot be empty.');
			return;
		}
		dispatch('save', localSelector);
	}
</script>

<div class="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center p-4 z-50">
	<div class="bg-white rounded-lg shadow-2xl w-full max-w-lg">
		<header class="p-4 border-b">
			<h2 class="text-xl font-bold text-gray-800">{selector ? 'Edit' : 'Create'} Custom Selector</h2>
		</header>

		<main class="p-6 space-y-4">
			<div>
				<label for="selector-tag" class="label">Tag Name</label>
				<input
					id="selector-tag"
					bind:value={localSelector.tag}
					placeholder="e.g., nas-select"
					class="input font-mono"
					disabled={!!selector}
				/>
				{#if selector}
					<p class="text-xs text-gray-500 mt-1">Tag name cannot be changed after creation.</p>
				{/if}
			</div>

			<div>
				<h3 class="label">Selector Members</h3>
				<div class="grid grid-cols-2 gap-2 p-3 border rounded-md max-h-64 overflow-y-auto">
					{#each availableMembers as member}
						<label class="flex items-center space-x-2">
							<input type="checkbox" bind:group={localSelector.members} value={member} class="h-4 w-4" />
							<span class="font-mono text-sm">{member}</span>
						</label>
					{/each}
				</div>
			</div>
		</main>

		<footer class="p-4 bg-gray-50 border-t flex justify-end space-x-2">
			<button on:click={() => dispatch('cancel')} class="btn-secondary">Cancel</button>
			<button on:click={handleSave} class="btn-primary">Save Selector</button>
		</footer>
	</div>
</div>

<style lang="postcss">
	@reference "tailwindcss";
	.label { @apply block text-sm font-medium text-gray-600 mb-1; }
	.input { @apply p-2 border border-gray-300 rounded-md w-full; }
	.input:disabled { @apply bg-gray-100 cursor-not-allowed; }
	.btn-primary { @apply bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700; }
	.btn-secondary { @apply bg-gray-200 text-gray-800 font-bold py-2 px-4 rounded-md hover:bg-gray-300; }
</style>