import { NexHeader } from "../types/v2";

export class NexHeaderValidator {
  public static validate(header: NexHeader): void {
    if (!header) {
      throw new Error("Missing graph header");
    }
    if (!header.agent_id) {
      throw new Error("Missing agent_id in header");
    }
    if (typeof header.synapse_budget !== "number") {
      throw new Error("Invalid synapse_budget in header");
    }
    if (!header.receipt_target) {
      throw new Error("Missing receipt_target in header");
    }
  }
}
