import { NexNode } from "../types/v2";

export class RewritePrimitive {
  public static async execute(node: NexNode): Promise<any> {
    let data = node.data;
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch (e) {
        // Keep as string if not valid JSON
      }
    }
    const { pattern, replacement } = data as any;
    return {
      type: "rewrite",
      id: node.id,
      pattern: pattern,
      replacement: replacement,
      applied: true,
      vibration_shift: 0.1 // Oya's law
    };
  }
}
