import { NexNode } from "../types/v2";

export class NodePrimitive {
  public static async execute(node: NexNode): Promise<any> {
    let data = node.data;
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch (e) {
        // Keep as string if not valid JSON
      }
    }
    return {
      type: node.kind,
      id: node.id,
      data: data,
      orisha: node.orisha,
      hermetic: node.hermetic
    };
  }
}
