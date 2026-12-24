import ReliabilityCard from "./ReliabilityCard";
import { AIExplanation } from "../../types";

export function DecisionContractCard({ explanation }: { explanation: AIExplanation }) {
  return <ReliabilityCard explanation={explanation} />;
}
