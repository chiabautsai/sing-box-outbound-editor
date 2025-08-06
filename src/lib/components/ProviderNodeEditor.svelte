<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import type { ProviderNode, ProtocolConfig, ProtocolType } from '$lib/types/singbox';
	import { v4 as uuidv4 } from 'uuid';
	import Hysteria2Form from './protocol_forms/Hysteria2Form.svelte';
	import TuicForm from './protocol_forms/TuicForm.svelte';
	import TrojanForm from './protocol_forms/TrojanForm.svelte';

	export let node: ProviderNode | null; // If null, we are in "create" mode

	const dispatch = createEventDispatcher();

	// Create a local copy to edit, preventing direct mutation of the store
	let localNode: ProviderNode;
	if (node) {
		localNode = JSON.parse(JSON.stringify(node));
	} else {
		// Default structure for a new node
		localNode = {
			id: uuidv4(),
			providerName: '',
			location: '',
			serverAddress: '',
			protocols: []
		};
	}

	const availableProtocols: ProtocolType[] = ['hysteria2', 'tuic', 'trojan'];
	let selectedProtocolToAdd: ProtocolType = 'hysteria2';

	function handleAddProtocol() {
		let newProtocol: ProtocolConfig;
		switch (selectedProtocolToAdd) {
			case 'trojan':
				newProtocol = { type: 'trojan', port: 443, password: '', multiplex: true, max_streams: 8 };
				break;
			case 'tuic':
				newProtocol = { type: 'tuic', port: 8445, uuid: '', password: '', congestion_control: 'bbr' };
				break;
			case 'hysteria2':
			default:
				newProtocol = { type: 'hysteria2', port: 4433, up_mbps: 30, down_mbps: 300, password: '' };
				break;
		}
		localNode.protocols = [...localNode.protocols, newProtocol];
	}

	function handleDeleteProtocol(index: number) {
		localNode.protocols.splice(index, 1);
		localNode.protocols = localNode.protocols; // Trigger reactivity
	}

	function handleSave() {
		dispatch('save', localNode);
	}

	function handleCancel() {
		dispatch('cancel');
	}
</script>

<div class="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center p-4 z-50">
	<div class="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
		<header class="p-4 border-b">
			<h2 class="text-xl font-bold text-gray-800">
				{node ? 'Edit' : 'Create'} Provider Node
			</h2>
		</header>

		<main class="p-6 space-y-4 overflow-y-auto">
			<!-- Core Info -->
			<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
				<input bind:value={localNode.providerName} placeholder="Provider Name (e.g., SpartanHost)" class="input" />
				<input bind:value={localNode.location} placeholder="Location (e.g., SEA)" class="input" />
			</div>
			<input bind:value={localNode.serverAddress} placeholder="Server Address (e.g., handle.sptn.example.com)" class="input w-full" />

			<!-- Protocols Section -->
			<div class="pt-4 border-t">
				<h3 class="text-lg font-semibold mb-2">Protocols</h3>
				<div class="space-y-3">
					{#each localNode.protocols as protocol, i (protocol.type + i)}
						<div class="bg-gray-50 p-3 rounded-md border">
							<div class="flex justify-between items-center mb-2">
								<h4 class="font-semibold text-gray-700 capitalize">{protocol.type}</h4>
								<button on:click={() => handleDeleteProtocol(i)} class="text-red-500 font-semibold text-sm">Remove</button>
							</div>
							<!-- Render correct form based on type -->
							{#if protocol.type === 'hysteria2'}
								<Hysteria2Form bind:config={protocol} />
							{:else if protocol.type === 'tuic'}
								<TuicForm bind:config={protocol} />
							{:else if protocol.type === 'trojan'}
								<TrojanForm bind:config={protocol} />
							{/if}
						</div>
					{/each}
				</div>
				<div class="mt-4 flex items-center space-x-2">
					<select bind:value={selectedProtocolToAdd} class="input">
						{#each availableProtocols as proto}
							<option value={proto}>{proto}</option>
						{/each}
					</select>
					<button on:click={handleAddProtocol} class="btn-secondary">
						+ Add Protocol
					</button>
				</div>
			</div>
		</main>

		<footer class="p-4 bg-gray-50 border-t flex justify-end space-x-2">
			<button on:click={handleCancel} class="btn-secondary">Cancel</button>
			<button on:click={handleSave} class="btn-primary">Save Node</button>
		</footer>
	</div>
</div>

<style lang="postcss">
	@reference "tailwindcss";
	.input {
		@apply p-2 border border-gray-300 rounded-md w-full;
	}
	.btn-primary {
		@apply bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700;
	}
	.btn-secondary {
		@apply bg-gray-200 text-gray-800 font-bold py-2 px-4 rounded-md hover:bg-gray-300;
	}
</style>