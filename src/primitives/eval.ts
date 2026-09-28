import { NexNode } from "../types/v2";

export class EvalPrimitive {
  public static async execute(node: NexNode): Promise<any> {
    let data = node.data;
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch (e) {
        // Keep as string if not valid JSON
      }
    }
    
    // Eval primitive handles recursive execution or specific tool/query execution
    // Mapping to Sango's law (Cause & Effect)
    
    if (node.kind === "query") {
      return {
        type: "query",
        id: node.id,
        data: data,
        larql: node.larql || false,
        result: "Query results (Sango's effect)"
      };
    }

    return {
      type: "eval",
      id: node.id,
      data: data,
      cause_and_effect: true
    };
  }
}
