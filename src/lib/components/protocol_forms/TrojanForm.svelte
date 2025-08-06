<script lang="ts">
	import type { TrojanConfig } from '$lib/types/singbox';

	export let config: TrojanConfig;
</script>

<div class="space-y-2">
	<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
		<div>
			<label class="label" for="trojan-port">Port</label>
			<input id="trojan-port" type="number" class="input" bind:value={config.port} />
		</div>
		<div>
			<label class="label" for="trojan-streams">Max Streams</label>
			<input id="trojan-streams" type="number" class="input" bind:value={config.max_streams} disabled={!config.multiplex} />
		</div>
	</div>
	<div>
		<label class="label" for="trojan-pass">Password</label>
		<input id="trojan-pass" type="text" class="input" bind:value={config.password} placeholder="Trojan Password" />
	</div>
	<div class="flex items-center space-x-2 mt-2">
		<input id="trojan-mux" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" bind:checked={config.multiplex} />
		<label for="trojan-mux" class="text-sm text-gray-700">Enable Multiplexing</label>
	</div>
</div>

<style lang="postcss">
	@reference "tailwindcss";
	.label { @apply block text-sm font-medium text-gray-600 mb-1; }
	.input { @apply p-2 border border-gray-300 rounded-md w-full; }
	.input:disabled { @apply bg-gray-100 cursor-not-allowed; }
</style>