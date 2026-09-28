import { NexNode } from "../types/v2";

export class GuardPrimitive {
  public static async execute(node: NexNode): Promise<any> {
    let data = node.data;
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch (e) {
        // Keep as string if not valid JSON
      }
    }
    const { condition, consequence } = data as any;

    let conditionMet = true;
    if (condition) {
      conditionMet = await this.evaluateCondition(condition);
    }

    if (!conditionMet && consequence === "deny") {
      throw new Error(`Guard "${node.id}" denied execution (consequence: deny)`);
    }

    return {
      type: "guard",
      id: node.id,
      passed: conditionMet,
      consequence,
      truth_density: node.odù_influence || 1.0 // Mock truth-density for now
    };
  }

  private static async evaluateCondition(condition: any): Promise<boolean> {
    if (typeof condition === "boolean") return condition;
    if (typeof condition === "string") return condition.length > 0;
    if (typeof condition === "number") return condition > 0;
    return true;
  }
}
