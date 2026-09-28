/**
 * Nex Graph Schema v2.0
 */

export interface NexHeader {
  agent_id: string;
  parent_hash?: string;
  odù_signature?: string;
  temporal_state?: {
    day: number;
    resonance_signature: string;
    hermetic_weight: number;
  };
  synapse_budget: number;
  receipt_target: string;
}

export type NexNodeKind =
  | "goal"
  | "agent"
  | "memory"
  | "tool"
  | "guard"
  | "rewrite"
  | "reflect"
  | "merge"
  | "parallel"
  | "query"; // New in v2.0

export interface NexNode {
  id: string;
  kind: NexNodeKind;
  data: Record<string, any> | string;
  orisha?: string;
  hermetic?: string;
  note?: string;
  guard?: string; // Twelve-thrones integration
  odù_influence?: number; // IfáScript integration
  larql?: boolean; // query node specific
}

export type NexLinkType = "sync" | "async" | "parallel" | "depend" | "conditional"; // conditional added in v2.0

export interface NexLink {
  from: string;
  to: string;
  type: NexLinkType;
  condition?: string; // for conditional links
}

export interface NexGraph {
  header: NexHeader; // Required in v2.0
  nodes: NexNode[];
  links: NexLink[];
  entry: string;
  result?: any;
  meta?: Record<string, any>;
}
