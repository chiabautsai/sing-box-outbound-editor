<script lang="ts">
	// --- Svelte and Component Imports ---
	import { setContext } from 'svelte';
	import { droppable } from '$lib/actions/droppable';
	import ProviderNodeCard from '$lib/components/ProviderNodeCard.svelte';
	import CustomSelectorCard from '$lib/components/CustomSelectorCard.svelte';
	import ProviderNodeEditor from '$lib/components/ProviderNodeEditor.svelte';
	import CustomSelectorEditor from '$lib/components/CustomSelectorEditor.svelte';

	// --- Core Logic & Type Imports ---
	import {
		originalConfigStore,
		providerNodesStore,
		customSelectorsStore,
		utilityOutboundsStore,
		errorStore
	} from '$lib/core/stores';
	import { parseOutbounds, generateOutbounds } from '$lib/core/transformer';
	import { sortable } from '$lib/actions/sortable';
	import type { SingBoxConfig, ProviderNode, CustomSelector } from '$lib/types/singbox';

	// --- Component State ---
	let jsonInput = '';
	let jsonOutput = '';
	let copyButtonText = 'Generate & Copy to Clipboard';

	// State for Provider Node Editor Modal
	let editingNode: ProviderNode | null = null;
	let isCreatingNode = false;

	// State for Custom Selector Editor Modal
	let editingSelector: CustomSelector | null = null;
	let isCreatingSelector = false;

	// Provide stores to context so deeply nested children can access them
	setContext('providerNodesStore', providerNodesStore);

	// --- Core Application Functions ---

	function handleLoadConfig() {
		errorStore.set(null);
		if (!jsonInput.trim()) {
			errorStore.set('Input JSON cannot be empty.');
			return;
		}

		try {
			const config: SingBoxConfig = JSON.parse(jsonInput);
			if (!config.outbounds || !Array.isArray(config.outbounds)) {
				errorStore.set("Invalid configuration: 'outbounds' array is missing or invalid.");
				return;
			}

			const { outbounds, ...restOfConfig } = config;
			const { providerNodes, customSelectors, utilityOutbounds } = parseOutbounds(outbounds);

			providerNodesStore.set(providerNodes);
			customSelectorsStore.set(customSelectors);
			utilityOutboundsStore.set(utilityOutbounds);
			originalConfigStore.set(restOfConfig);
		} catch (e) {
			console.error(e);
			errorStore.set('Failed to parse JSON. Please check the format and try again.');
		}
	}

	function handleGenerate() {
		if ($providerNodesStore.length === 0 && $customSelectorsStore.length === 0) {
			errorStore.set('Cannot generate config: No provider nodes or custom selectors are loaded.');
			return;
		}
		errorStore.set(null);

		try {
			const finalOutbounds = generateOutbounds({
				providerNodes: $providerNodesStore,
				customSelectors: $customSelectorsStore,
				utilityOutbounds: $utilityOutboundsStore
			});

			const finalConfig = {
				...$originalConfigStore,
				outbounds: finalOutbounds
			};

			jsonOutput = JSON.stringify(finalConfig, null, 2); // Pretty-print JSON

			navigator.clipboard.writeText(jsonOutput).then(() => {
				copyButtonText = 'Copied!';
				setTimeout(() => {
					copyButtonText = 'Generate & Copy to Clipboard';
				}, 2000);
			});
		} catch (e) {
			console.error(e);
			errorStore.set('Failed to generate configuration.');
		}
	}

	function handleProviderNodeSort(event: CustomEvent<{ oldIndex: number; newIndex: number }>) {
		const { oldIndex, newIndex } = event.detail;
		providerNodesStore.update((nodes) => {
			const movedItem = nodes.splice(oldIndex, 1)[0];
			nodes.splice(newIndex, 0, movedItem);
			return nodes;
		});
	}

	// --- CRUD Functions for Provider Nodes ---

	function openEditor(node: ProviderNode) {
		editingNode = node;
		isCreatingNode = false;
	}

	function openCreator() {
		editingNode = null;
		isCreatingNode = true;
	}

	function closeEditor() {
		editingNode = null;
		isCreatingNode = false;
	}

	function handleSaveNode(event: CustomEvent<ProviderNode>) {
		const savedNode = event.detail;
		if (isCreatingNode) {
			providerNodesStore.update((nodes) => [...nodes, savedNode]);
		} else {
			providerNodesStore.update((nodes) => {
				const index = nodes.findIndex((n) => n.id === savedNode.id);
				if (index !== -1) {
					nodes[index] = savedNode;
				}
				return nodes;
			});
		}
		closeEditor();
	}

	function handleDeleteNode(nodeId: string) {
		const nodeToDelete = $providerNodesStore.find((n) => n.id === nodeId);
		if (!nodeToDelete) return;

		if (
			confirm(
				`Are you sure you want to delete the "${nodeToDelete.providerName} - ${nodeToDelete.location}" provider node? This will also remove it from any custom selectors.`
			)
		) {
			const selectorTagToRemove = `${nodeToDelete.providerName}-select`;

			// Atomically update the custom selectors first
			customSelectorsStore.update((selectors) => {
				return selectors.map((selector) => {
					const updatedMembers = selector.members.filter(
						(member) => member !== selectorTagToRemove
					);
					return { ...selector, members: updatedMembers };
				});
			});

			// Then, update the provider nodes store
			providerNodesStore.update((nodes) => nodes.filter((n) => n.id !== nodeId));
		}
	}

	// --- CRUD Functions for Custom Selectors ---

	function openSelectorEditor(selector: CustomSelector) {
		editingSelector = selector;
		isCreatingSelector = false;
	}

	function openSelectorCreator() {
		editingSelector = null;
		isCreatingSelector = true;
	}

	function closeSelectorEditor() {
		editingSelector = null;
		isCreatingSelector = false;
	}

	function handleSaveSelector(event: CustomEvent<CustomSelector>) {
		const savedSelector = event.detail;
		if (isCreatingSelector) {
			customSelectorsStore.update((selectors) => [...selectors, savedSelector]);
		} else {
			customSelectorsStore.update((selectors) => {
				const index = selectors.findIndex((s) => s.tag === savedSelector.tag);
				if (index !== -1) {
					selectors[index] = savedSelector;
				}
				return selectors;
			});
		}
		closeSelectorEditor();
	}

	function handleDeleteSelector(selectorTag: string) {
		if (confirm(`Are you sure you want to delete the "${selectorTag}" selector?`)) {
			customSelectorsStore.update((selectors) => selectors.filter((s) => s.tag !== selectorTag));
		}
	}

	function handleFileDrop(event: CustomEvent<{ content: string }>) {
		jsonInput = event.detail.content;
		handleLoadConfig();
	}
</script>

<!-- Render Modals -->
{#if isCreatingNode || editingNode}
	<ProviderNodeEditor node={editingNode} on:save={handleSaveNode} on:cancel={closeEditor} />
{/if}

{#if isCreatingSelector || editingSelector}
	<CustomSelectorEditor
		selector={editingSelector}
		on:save={handleSaveSelector}
		on:cancel={closeSelectorEditor}
	/>
{/if}

<!-- Main Application Layout -->
<main class="container mx-auto min-h-screen bg-gray-50 p-4 font-sans md:p-8">
	<header class="mb-8">
		<h1 class="text-4xl font-bold text-gray-800">Sing-Box Outbound Editor</h1>
		<p class="mt-2 text-gray-600">
			A simple UI to manage complex, multi-protocol provider nodes in your configuration.
		</p>
	</header>

	{#if $errorStore}
		<div
			class="relative mb-6 rounded-md border border-red-400 bg-red-100 px-4 py-3 text-red-700"
			role="alert"
		>
			<strong class="font-bold">Error: </strong>
			<span class="block sm:inline">{$errorStore}</span>
		</div>
	{/if}

	<div class="mb-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
		<div class="flex flex-col">
			<label for="json-input" class="block text-sm font-medium text-gray-700 mb-1">
				1. Paste or Drop Full Sing-Box JSON
			</label>
			<textarea
				id="json-input"
				bind:value={jsonInput}
				class="w-full flex-grow p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-all"
				placeholder="Paste your config.json here, or drag and drop the file onto this area."
				use:droppable
				on:filedrop={handleFileDrop}
			></textarea>
			<button
				on:click={handleLoadConfig}
				class="mt-2 w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
			>
				Load & Parse Configuration
			</button>
		</div>
		<div class="flex flex-col">
			<label for="json-output" class="mb-1 block text-sm font-medium text-gray-700">
				3. Copy Updated JSON
			</label>
			<textarea
				id="json-output"
				bind:value={jsonOutput}
				readonly
				class="w-full flex-grow rounded-md border border-gray-300 bg-gray-100 p-3 font-mono text-sm"
				placeholder="Your updated config will appear here..."
			></textarea>
			<button
				on:click={handleGenerate}
				class="mt-2 w-full rounded-md bg-green-600 px-4 py-2 font-bold text-white transition-colors hover:bg-green-700"
			>
				{copyButtonText}
			</button>
		</div>
	</div>

	<section class="space-y-6">
		<h2 class="border-b pb-2 text-2xl font-semibold text-gray-800">2. Edit Your Configuration</h2>

		<div>
			<div class="mb-3 flex items-center justify-between">
				<h3 class="text-xl font-semibold text-gray-700">Provider Nodes</h3>
				<button
					on:click={openCreator}
					class="rounded-md bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
				>
					+ Add Provider Node
				</button>
			</div>
			<div class="space-y-3" use:sortable on:sort={handleProviderNodeSort}>
				{#each $providerNodesStore as node (node.id)}
					<ProviderNodeCard
						{node}
						on:edit={() => openEditor(node)}
						on:delete={() => handleDeleteNode(node.id)}
					/>
				{/each}
			</div>
		</div>

		<div>
			<div class="mb-3 flex items-center justify-between">
				<h3 class="text-xl font-semibold text-gray-700">Custom Selectors</h3>
				<button
					on:click={openSelectorCreator}
					class="rounded-md bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
				>
					+ Add Custom Selector
				</button>
			</div>
			<div class="space-y-3">
				{#each $customSelectorsStore as selector (selector.tag)}
					<CustomSelectorCard
						{selector}
						on:edit={() => openSelectorEditor(selector)}
						on:delete={() => handleDeleteSelector(selector.tag)}
					/>
				{/each}
			</div>
		</div>

		<div>
			<h3 class="mb-3 text-xl font-semibold text-gray-700">Utility Outbounds</h3>
			{#if $utilityOutboundsStore.length > 0}
				<div class="rounded-md border bg-white p-4 text-gray-600">
					<p>
						Preserved outbounds:
						<span class="rounded bg-gray-100 p-1 font-mono text-sm">
							{$utilityOutboundsStore.map((o) => o.tag).join(', ')}
						</span>
					</p>
				</div>
			{:else}
				<p class="p-4 text-gray-500 italic">No utility outbounds loaded.</p>
			{/if}
		</div>
	</section>
</main>

<style lang="postcss">
	@reference "tailwindcss";
	:global(textarea.drop-active) {
		@apply ring-2 ring-blue-500 border-blue-500 bg-blue-50;
	}
</style>
