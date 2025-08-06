<script lang="ts">
	import type { Hysteria2Config } from '$lib/types/singbox';

	export let config: Hysteria2Config;
</script>

<div class="space-y-2">
	<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
		<div>
			<label class="label" for="h2-port">Port</label>
			<input id="h2-port" type="number" class="input" bind:value={config.port} />
		</div>
		<div>
			<label class="label" for="h2-up">Up (Mbps)</label>
			<input id="h2-up" type="number" class="input" bind:value={config.up_mbps} />
		</div>
		<div>
			<label class="label" for="h2-down">Down (Mbps)</label>
			<input id="h2-down" type="number" class="input" bind:value={config.down_mbps} />
		</div>
	</div>
	<div>
		<label class="label" for="h2-pass">Password</label>
		<input id="h2-pass" type="text" class="input" bind:value={config.password} placeholder="Hysteria2 Password" />
	</div>
</div>

<style lang="postcss">
	@reference "tailwindcss";
	.label { @apply block text-sm font-medium text-gray-600 mb-1; }
	.input { @apply p-2 border border-gray-300 rounded-md w-full; }
</style>