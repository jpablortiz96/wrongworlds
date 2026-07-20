import { SignalCityExperience } from "@/experience/signal-city-experience";
import { loadFinalEvaluationSummary } from "@/integrations/evidence/load-final-evaluation-summary";
import { isDeterministicE2eMode } from "@/integrations/testing/deterministic-e2e-mode";

interface HomePageProps {
  readonly searchParams: Promise<{ readonly mode?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [params, evidenceSummary] = await Promise.all([
    searchParams,
    loadFinalEvaluationSummary(),
  ]);
  return (
    <SignalCityExperience
      deterministicE2e={isDeterministicE2eMode(process.env)}
      initialJudgeMode={params.mode === "judge"}
      evidenceSummary={evidenceSummary}
    />
  );
}
