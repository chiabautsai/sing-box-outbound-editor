<script lang="ts">
	import type { TuicConfig } from '$lib/types/singbox';

	export let config: TuicConfig;
</script>

<div class="space-y-2">
	<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
		<div>
			<label class="label" for="tuic-port">Port</label>
			<input id="tuic-port" type="number" class="input" bind:value={config.port} />
		</div>
		<div>
			<label class="label" for="tuic-cc">Congestion Control</label>
			<select id="tuic-cc" class="input" bind:value={config.congestion_control}>
				<option value="bbr">bbr</option>
				<option value="cubic">cubic</option>
				<option value="new_reno">new_reno</option>
			</select>
		</div>
	</div>
	<div>
		<label class="label" for="tuic-uuid">UUID</label>
		<input id="tuic-uuid" type="text" class="input" bind:value={config.uuid} placeholder="TUIC User ID" />
	</div>
	<div>
		<label class="label" for="tuic-pass">Password</label>
		<input id="tuic-pass" type="text" class="input" bind:value={config.password} placeholder="TUIC Password" />
	</div>
</div>

<style lang="postcss">
	@reference "tailwindcss";
	.label { @apply block text-sm font-medium text-gray-600 mb-1; }
	.input { @apply p-2 border border-gray-300 rounded-md w-full; }
</style>