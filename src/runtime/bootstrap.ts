import { NexInterpreter } from "./interpreter";
import { NexGraph } from "../types/v2";
import * as fs from "fs";

async function main() {
  const graphPath = process.argv[2] || "./v2-example-graph.json";
  
  if (!fs.existsSync(graphPath)) {
    console.error(`Graph file not found: ${graphPath}`);
    process.exit(1);
  }

  const graph: NexGraph = JSON.parse(fs.readFileSync(graphPath, "utf-8"));

  console.log("--- NEX v2.0 BOOTSTRAP ---");
  console.log(`Agent: ${graph.header.agent_id}`);
  console.log(`Synapse Budget: ${graph.header.synapse_budget}`);
  console.log("--------------------------");

  const interpreter = new NexInterpreter(graph);

  try {
    const result = await interpreter.execute();
    console.log("Execution Result:", JSON.stringify(result, null, 2));
    
    const output = interpreter.outputGraph();
    fs.writeFileSync("./v2-output.json", JSON.stringify(output, null, 2));
    console.log("Output saved to v2-output.json");
  } catch (error) {
    console.error("Execution Failed:", error);
  }
}

main();
