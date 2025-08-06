
// -- Part 1: Raw sing-box Configuration Types --
// These types match the structure of the input/output JSON file.

export interface SingBoxConfig {
  log?: object;
  experimental?: object;
  dns?: object;
  inbounds?: object[];
  outbounds: Outbound[];
  route?: object;
}

interface BaseOutbound {
  tag: string;
}

export interface OutboundTLSConfig {
  enabled: boolean;
  server_name: string;
  insecure?: boolean;
  alpn?: string[];
  // Other TLS fields can be added as needed
}

export interface TrojanOutbound extends BaseOutbound {
  type: 'trojan';
  server: string;
  server_port: number;
  password?: string;
  tls?: OutboundTLSConfig;
  multiplex?: {
    enabled: boolean;
    max_streams?: number;
  };
}

export interface Hysteria2Outbound extends BaseOutbound {
  type: 'hysteria2';
  server: string;
  server_port: number;
  up_mbps?: number;
  down_mbps?: number;
  password?: string;
  tls?: OutboundTLSConfig;
}

export interface TuicOutbound extends BaseOutbound {
  type: 'tuic';
  server: string;
  server_port: number;
  uuid?: string;
  password?: string;
  congestion_control?: 'cubic' | 'bbr' | 'new_reno';
  tls?: OutboundTLSConfig;
}

export interface SelectorOutbound extends BaseOutbound {
  type: 'selector';
  outbounds: string[];
  default?: string;
}

export interface DirectOutbound extends BaseOutbound {
  type: 'direct';
}

export interface BlockOutbound extends BaseOutbound {
  type: 'block';
}

// A union type representing any possible outbound object
export type Outbound =
  | TrojanOutbound
  | Hysteria2Outbound
  | TuicOutbound
  | SelectorOutbound
  | DirectOutbound
  | BlockOutbound;


// -- Part 2: Abstracted UI-Friendly Models --
// These are the high-level structures our Svelte components will work with.

export type ProtocolType = 'hysteria2' | 'tuic' | 'trojan'; // Add more as needed

// Configuration specific to each protocol, without redundant info like server address
export interface BaseProtocolConfig {
    type: ProtocolType;
}

export interface Hysteria2Config extends BaseProtocolConfig {
    type: 'hysteria2';
    port: number;
    up_mbps: number;
    down_mbps: number;
    password?: string;
}

export interface TuicConfig extends BaseProtocolConfig {
    type: 'tuic';
    port: number;
    uuid?: string;
    password?: string;
    congestion_control: 'cubic' | 'bbr' | 'new_reno';
}

export interface TrojanConfig extends BaseProtocolConfig {
    type: 'trojan';
    port: number;
    password?: string;
    multiplex: boolean;
    max_streams?: number;
}

export type ProtocolConfig = Hysteria2Config | TuicConfig | TrojanConfig;

// The main object for our UI to manage a full provider node
export interface ProviderNode {
  id: string; // A unique ID for UI purposes (e.g., UUID)
  providerName: string;
  location: string;
  serverAddress: string;
  protocols: ProtocolConfig[];
}

// A model for custom selectors like 'nas-select'
export interface CustomSelector {
  tag: string;
  members: string[];
}