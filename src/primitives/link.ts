import { NexLink } from "../types/v2";

export class LinkPrimitive {
  public static evaluateConditional(link: NexLink, previousResult: any): boolean {
    if (link.type !== "conditional") return true;
    if (!link.condition) return true;
    
    // Evaluate condition against previous result
    // For now, simple property check or equality
    if (typeof previousResult === 'object' && previousResult !== null) {
      return !!previousResult[link.condition];
    }
    return false;
  }
}
