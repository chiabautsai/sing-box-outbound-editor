
import { writable } from 'svelte/store';
import type { ProviderNode, CustomSelector, Outbound, SingBoxConfig } from '$lib/types/singbox';

// Store for the original config, excluding the outbounds array
export const originalConfigStore = writable<Omit<SingBoxConfig, 'outbounds'>>({});

// Stores for our abstracted outbound models
export const providerNodesStore = writable<ProviderNode[]>([]);
export const customSelectorsStore = writable<CustomSelector[]>([]);
export const utilityOutboundsStore = writable<Outbound[]>([]);

// Store for managing UI state, e.g., error messages
export const errorStore = writable<string | null>(null);