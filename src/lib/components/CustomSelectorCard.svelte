<script lang="ts">
    import type { CustomSelector } from '$lib/types/singbox';
    import { createEventDispatcher } from 'svelte';

    export let selector: CustomSelector;
    const dispatch = createEventDispatcher();
</script>

<div class="bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex items-center justify-between transition-shadow hover:shadow-md">
	<div>
		<h4 class="font-bold text-lg text-gray-800 font-mono">{selector.tag}</h4>
		<p class="text-sm text-gray-600 mt-1">
			Members: <span class="font-semibold">{selector.members.length}</span> selectors
		</p>
	</div>
    <div class="space-x-3">
		<button on:click={() => dispatch('edit')} class="font-semibold text-blue-600 hover:text-blue-800 transition-colors">Edit</button>
		<button on:click={() => dispatch('delete')} class="font-semibold text-red-600 hover:text-red-800 transition-colors">Delete</button>
	</div>
</div>