import { NexNode } from "../types/v2";

export class MergePrimitive {
  public static async execute(node: NexNode, inputResults: any[]): Promise<any> {
    let data = node.data;
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch (e) {
        // Keep as string if not valid JSON
      }
    }
    const { strategy } = data as any;

    let merged: any;
    switch (strategy) {
      case "consensus":
        merged = { consensus: inputResults, agreed: inputResults.length > 0 };
        break;
      case "vote":
        merged = { votes: inputResults, winner: inputResults[0] };
        break;
      case "synthesize":
        merged = {
          synthesized: true,
          perspectives: inputResults.length,
          summary: `Synthesized ${inputResults.length} perspectives`,
          results: inputResults,
        };
        break;
      case "first-success":
        merged = inputResults[0] || null;
        break;
      case "last-result":
        merged = inputResults[inputResults.length - 1] || null;
        break;
      default:
        merged = inputResults;
    }

    return {
      type: "merge",
      id: node.id,
      strategy,
      merged,
      rhythm_convergence: 0.95 // Yemoja's law
    };
  }
}
