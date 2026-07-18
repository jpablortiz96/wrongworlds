import { SignalCityExperience } from "@/experience/signal-city-experience";
import { isDeterministicE2eMode } from "@/integrations/testing/deterministic-e2e-mode";

export default function HomePage() {
  return <SignalCityExperience deterministicE2e={isDeterministicE2eMode(process.env)} />;
}
