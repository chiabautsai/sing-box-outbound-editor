// src/lib/core/transformer.ts

import type {
    Outbound,
    ProviderNode,
    ProtocolConfig,
    CustomSelector,
    SelectorOutbound,
    TrojanOutbound,
    Hysteria2Outbound,
    TuicOutbound
} from '$lib/types/singbox';
import { v4 as uuidv4 } from 'uuid';

/**
 * Parses a flat array of sing-box outbounds into high-level, UI-friendly models.
 * @param outbounds The raw outbound array from a sing-box config.
 * @returns An object containing ordered provider nodes, custom selectors, and utility outbounds.
 */
export function parseOutbounds(outbounds: Outbound[]): {
    providerNodes: ProviderNode[];
    customSelectors: CustomSelector[];
    utilityOutbounds: Outbound[];
} {
    const providerNodes: ProviderNode[] = [];
    const customSelectors: CustomSelector[] = [];
    const utilityOutbounds: Outbound[] = [];

    const outboundMap = new Map<string, Outbound>(outbounds.map((o) => [o.tag, o]));
    const mainSelector = outbounds.find((o) => o.type === 'selector' && o.tag === 'select') as SelectorOutbound | undefined;

    if (!mainSelector) {
        console.warn("Main 'select' outbound not found. Provider node parsing will be skipped.");
    }

    const processedTags = new Set<string>();

    if (mainSelector) {
        processedTags.add(mainSelector.tag);
        for (const providerSelectorTag of mainSelector.outbounds) {
            const providerSelector = outboundMap.get(providerSelectorTag) as SelectorOutbound | undefined;
            if (!providerSelector || providerSelector.type !== 'selector') continue;

            processedTags.add(providerSelector.tag);
            const providerName = providerSelector.tag.replace(/-select$/, '');
            let location = '';
            let serverAddress = '';
            const protocols: ProtocolConfig[] = [];

            for (const protocolTag of providerSelector.outbounds) {
                const protocolOutbound = outboundMap.get(protocolTag);
                if (!protocolOutbound) continue;
                
                processedTags.add(protocolTag);
                
                const commonServer = (protocolOutbound as any).server;
                if (commonServer) serverAddress = commonServer;

                const locationMatch = protocolTag.match(new RegExp(`^${providerName}-([A-Z]{2,4})-`));
                if (locationMatch) location = locationMatch[1];
                
                switch (protocolOutbound.type) {
                    case 'hysteria2':
                        protocols.push({
                            type: 'hysteria2',
                            port: protocolOutbound.server_port,
                            password: protocolOutbound.password,
                            up_mbps: protocolOutbound.up_mbps || 0,
                            down_mbps: protocolOutbound.down_mbps || 0,
                        } as ProtocolConfig);
                        break;
                    case 'tuic':
                         protocols.push({
                            type: 'tuic',
                            port: protocolOutbound.server_port,
                            uuid: protocolOutbound.uuid,
                            password: protocolOutbound.password,
                            congestion_control: protocolOutbound.congestion_control || 'bbr',
                        } as ProtocolConfig);
                        break;
                    case 'trojan':
                         protocols.push({
                            type: 'trojan',
                            port: protocolOutbound.server_port,
                            password: protocolOutbound.password,
                            multiplex: protocolOutbound.multiplex?.enabled || false,
                            max_streams: protocolOutbound.multiplex?.max_streams, // Correctly captures undefined
                        } as ProtocolConfig);
                        break;
                }
            }

            providerNodes.push({
                id: uuidv4(),
                providerName,
                location,
                serverAddress,
                protocols,
            });
        }
    }
    
    for (const outbound of outbounds) {
        if (processedTags.has(outbound.tag)) continue;

        if (outbound.type === 'direct' || outbound.type === 'block') {
            utilityOutbounds.push(outbound);
        } else if (outbound.type === 'selector') {
            customSelectors.push({
                tag: outbound.tag,
                members: outbound.outbounds,
            });
        }
        processedTags.add(outbound.tag);
    }

    return { providerNodes, customSelectors, utilityOutbounds };
}

/**
 * Generates a flat array of sing-box outbounds from high-level UI models.
 * @param models An object containing the user-configured provider nodes, selectors, etc.
 * @returns A flat array of Outbound objects ready to be included in a sing-box config.
 */
export function generateOutbounds({
    providerNodes,
    customSelectors,
    utilityOutbounds,
}: {
    providerNodes: ProviderNode[];
    customSelectors: CustomSelector[];
    utilityOutbounds: Outbound[];
}): Outbound[] {
    const newOutbounds: Outbound[] = [];
    const mainSelectorMembers: string[] = [];

    for (const node of providerNodes) {
        const providerSelectorTag = `${node.providerName}-select`;
        mainSelectorMembers.push(providerSelectorTag);
        
        const protocolTags: string[] = [];

        for (const proto of node.protocols) {
            const protocolTag = `${node.providerName}-${node.location}-${proto.type.replace('2', '')}`; // Basic normalization
            protocolTags.push(protocolTag);
            
            const tlsConfig = { enabled: true, server_name: node.serverAddress };

            let outbound: Outbound | null = null;
            switch (proto.type) {
                case 'hysteria2':
                    outbound = { tag: protocolTag, type: 'hysteria2', server: node.serverAddress, server_port: proto.port, password: proto.password, up_mbps: proto.up_mbps, down_mbps: proto.down_mbps, tls: tlsConfig } as Hysteria2Outbound;
                    break;
                case 'tuic':
                    outbound = { tag: protocolTag, type: 'tuic', server: node.serverAddress, server_port: proto.port, uuid: proto.uuid, password: proto.password, congestion_control: proto.congestion_control, tls: tlsConfig } as TuicOutbound;
                    break;
                case 'trojan':
                    const multiplexConfig: { enabled: boolean; max_streams?: number } = {
                        enabled: proto.multiplex,
                    };
                    if (proto.multiplex && typeof proto.max_streams === 'number') {
                        multiplexConfig.max_streams = proto.max_streams;
                    }
                     outbound = {
                        tag: protocolTag,
                        type: 'trojan',
                        server: node.serverAddress,
                        server_port: proto.port,
                        password: proto.password,
                        tls: tlsConfig,
                        multiplex: multiplexConfig,
                    } as TrojanOutbound;
                    break;
            }
            if (outbound) newOutbounds.push(outbound);
        }

        newOutbounds.push({ tag: providerSelectorTag, type: 'selector', outbounds: protocolTags });
    }
    
    // Add the main 'select' selector at the top of the provider-related outbounds
    newOutbounds.unshift({ tag: 'select', type: 'selector', outbounds: mainSelectorMembers });
    
    for (const selector of customSelectors) {
        newOutbounds.push({ tag: selector.tag, type: 'selector', outbounds: selector.members });
    }
    
    newOutbounds.push(...utilityOutbounds);

    return newOutbounds;
}