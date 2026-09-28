/**
 * Nex Execution Context
 * 
 * Manages temporal state, agent context, and breath cycle tracking.
 */

export type BreathPhase = "inhale" | "hold_in" | "exhale" | "hold_out" | "pause";

export interface ExecutionContext {
  startTime: number;
  currentPhase: BreathPhase;
  temporalState?: {
    day: number;
    resonance_signature: string;
    hermetic_weight: number;
  };
  agentId: string;
  synapseBudget: number;
  synapseUsed: number;
}

export class NexContextManager {
  private context: ExecutionContext;

  constructor(agentId: string, budget: number, temporalState?: any) {
    this.context = {
      startTime: Date.now(),
      currentPhase: "inhale",
      agentId,
      synapseBudget: budget,
      synapseUsed: 0,
      temporalState
    };
  }

  public setPhase(phase: BreathPhase): void {
    this.context.currentPhase = phase;
  }

  public getContext(): ExecutionContext {
    return this.context;
  }

  public useSynapse(amount: number): void {
    this.context.synapseUsed += amount;
    if (this.context.synapseUsed > this.context.synapseBudget) {
      throw new Error("Synapse budget exceeded");
    }
  }
}
