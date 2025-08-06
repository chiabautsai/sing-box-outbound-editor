<script lang="ts">
	import type { ProviderNode, ProtocolType } from '$lib/types/singbox';
	import { createEventDispatcher } from 'svelte';

	export let node: ProviderNode;

	const dispatch = createEventDispatcher();

	function getProtocolBadgeColor(type: ProtocolType) {
		switch (type) {
			case 'hysteria2': return 'bg-purple-200 text-purple-800';
			case 'tuic': return 'bg-green-200 text-green-800';
			case 'trojan': return 'bg-red-200 text-red-800';
			default: return 'bg-gray-200 text-gray-800';
		}
	}
</script>

<div class="bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex items-center justify-between transition-shadow hover:shadow-md">
	<div class="flex items-center space-x-4">
		<div class="text-gray-400 cursor-grab hover:text-gray-600" title="Drag to reorder">
			<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7" />
			</svg>
		</div>
		<div>
			<h4 class="font-bold text-lg text-gray-800">{node.providerName} - {node.location}</h4>
			<p class="text-sm text-gray-600 font-mono">{node.serverAddress}</p>
			<div class="mt-2 space-x-2">
				{#each node.protocols as protocol (protocol.type)}
					<span class="px-2 py-1 text-xs font-semibold rounded-full {getProtocolBadgeColor(protocol.type)}">
						{protocol.type}
					</span>
				{/each}
			</div>
		</div>
	</div>
	<div class="space-x-3">
		<button on:click={() => dispatch('edit')} class="font-semibold text-blue-600 hover:text-blue-800 transition-colors">Edit</button>
		<button on:click={() => dispatch('delete')} class="font-semibold text-red-600 hover:text-red-800 transition-colors">Delete</button>
	</div>
</div>