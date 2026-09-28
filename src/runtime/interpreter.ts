import { NexGraph, NexNode, NexLink } from "../types/v2";
import { NexHeaderValidator } from "./header";
import { NexContextManager } from "./context";
import { NodePrimitive } from "../primitives/node";
import { GuardPrimitive } from "../primitives/guard";
import { RewritePrimitive } from "../primitives/rewrite";
import { MergePrimitive } from "../primitives/merge";
import { SpawnPrimitive } from "../primitives/spawn";
import { EvalPrimitive } from "../primitives/eval";
import { LinkPrimitive } from "../primitives/link";

export class NexInterpreter {
  private graph: NexGraph;
  private contextManager: NexContextManager;
  private executed: Set<string> = new Set();
  private results: Map<string, any> = new Map();
  private guards: Map<string, boolean> = new Map();

  constructor(graph: NexGraph) {
    this.graph = graph;
    this.validate();
    this.contextManager = new NexContextManager(
      graph.header.agent_id,
      graph.header.synapse_budget,
      graph.header.temporal_state
    );
  }

  private validate(): void {
    // Validate header
    NexHeaderValidator.validate(this.graph.header);

    // Validate graph structure
    if (!this.graph.nodes || !Array.isArray(this.graph.nodes)) {
      throw new Error("Invalid graph: nodes must be an array");
    }
    if (!this.graph.entry) {
      throw new Error("Invalid graph: entry node not specified");
    }

    const nodeIds = new Set(this.graph.nodes.map(n => n.id));
    if (!nodeIds.has(this.graph.entry)) {
      throw new Error(`Invalid graph: entry node "${this.graph.entry}" does not exist`);
    }

    // Validate all links
    for (const link of this.graph.links || []) {
      if (!nodeIds.has(link.from)) {
        throw new Error(`Invalid link: from node "${link.from}" does not exist`);
      }
      if (!nodeIds.has(link.to)) {
        throw new Error(`Invalid link: to node "${link.to}" does not exist`);
      }
    }

    // Ensure at least one guard (Obatala's Law)
    const hasGuard = this.graph.nodes.some(n => n.kind === "guard");
    if (!hasGuard) {
      throw new Error("Invalid graph: must contain at least one guard node (Obatala's Law)");
    }
  }

  private getNode(id: string): NexNode | null {
    return this.graph.nodes.find(n => n.id === id) || null;
  }

  private getLinksFrom(id: string): NexLink[] {
    return (this.graph.links || []).filter(l => l.from === id);
  }

  private getLinksTo(id: string): NexLink[] {
    return (this.graph.links || []).filter(l => l.to === id);
  }

  public async execute(): Promise<any> {
    this.contextManager.setPhase("inhale");
    
    this.contextManager.setPhase("hold_in");
    
    const entryNode = this.getNode(this.graph.entry);
    if (!entryNode) {
      throw new Error(`Entry node "${this.graph.entry}" not found`);
    }

    this.contextManager.setPhase("exhale");
    const finalResult = await this.evalNode(entryNode);

    this.contextManager.setPhase("hold_out");
    
    this.contextManager.setPhase("pause");
    
    return finalResult;
  }

  private async evalNode(node: NexNode): Promise<any> {
    if (this.executed.has(node.id)) {
      return this.results.get(node.id);
    }

    // Tracking compute cost
    this.contextManager.useSynapse(10);

    let result: any;

    switch (node.kind) {
      case "goal":
      case "memory":
      case "tool":
        result = await NodePrimitive.execute(node);
        break;

      case "guard":
        result = await GuardPrimitive.execute(node);
        this.guards.set(node.id, result.passed);
        break;

      case "rewrite":
        result = await RewritePrimitive.execute(node);
        break;

      case "merge":
        const incomingResults = this.getLinksTo(node.id)
          .map(l => this.results.get(l.from))
          .filter(r => r !== undefined);
        result = await MergePrimitive.execute(node, incomingResults);
        break;

      case "agent":
        result = await SpawnPrimitive.execute(node, this.graph.header.agent_id, this.graph.header.parent_hash);
        break;

      case "reflect":
        result = { type: "reflect", id: node.id, reasoning: "Lateral reasoning invoked" };
        break;

      case "parallel":
        const outgoing = this.getLinksFrom(node.id).filter(l => l.type === "parallel");
        const results = await Promise.all(outgoing.map(link => {
          const nextNode = this.getNode(link.to);
          return nextNode ? this.evalNode(nextNode) : Promise.resolve(null);
        }));
        result = { type: "parallel", id: node.id, branches: results };
        break;

      case "query":
        result = await EvalPrimitive.execute(node);
        break;

      default:
        throw new Error(`Unknown node kind: ${node.kind}`);
    }

    this.executed.add(node.id);
    this.results.set(node.id, result);

    // Follow sync/depend/conditional links
    const outgoing = this.getLinksFrom(node.id);
    for (const link of outgoing) {
      if (link.type === "sync" || link.type === "depend") {
        const nextNode = this.getNode(link.to);
        if (nextNode) {
          await this.evalNode(nextNode);
        }
      } else if (link.type === "conditional") {
        if (LinkPrimitive.evaluateConditional(link, result)) {
          const nextNode = this.getNode(link.to);
          if (nextNode) {
            await this.evalNode(nextNode);
          }
        }
      }
    }

    return result;
  }

  public getResults(): Map<string, any> {
    return this.results;
  }

  public outputGraph(): NexGraph {
    return {
      ...this.graph,
      result: this.results.get(this.graph.entry),
      meta: {
        ...this.graph.meta,
        context: this.contextManager.getContext()
      }
    };
  }
}
