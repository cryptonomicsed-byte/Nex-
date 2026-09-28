import { NexNode } from "../types/v2";
import { Bipon39Bridge } from "../bridges/bipon39";

export class SpawnPrimitive {
  public static async execute(node: NexNode, parentId: string, parentHash?: string): Promise<any> {
    let data = node.data;
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch (e) {
        // Keep as string if not valid JSON
      }
    }
    const { role, goal, instructions } = data as any;
    
    // Derive DNA and Seed using Bipon39 bridge
    const agentId = `agent_${Math.random().toString(36).substring(2, 10)}`;
    const seed = Bipon39Bridge.deriveSeed(agentId, parentHash);
    const dna = Bipon39Bridge.getDNA(agentId);

    return {
      type: "agent",
      id: node.id,
      agent_id: agentId,
      dna,
      seed,
      role: role,
      goal: goal,
      instructions: instructions,
      spawned: true,
      parent_id: parentId
    };
  }
}
