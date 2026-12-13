import { agentCard } from "../lib/agent-card.js";

export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.status(200).json(agentCard());
}
