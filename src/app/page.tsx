import { SignalCityExperience } from "@/experience/signal-city-experience";
import { loadFinalEvaluationSummary } from "@/integrations/evidence/load-final-evaluation-summary";
import { loadAvailableGamefrontAssets } from "@/integrations/gamefront/load-gamefront-assets";
import { resolveAiRuntimeConfig } from "@/integrations/openai/belief-interpreter";
import { resolveInteractiveModeStatus } from "@/integrations/openai/interactive-policy";
import { isDeterministicE2eMode } from "@/integrations/testing/deterministic-e2e-mode";

interface HomePageProps {
  readonly searchParams: Promise<{ readonly mode?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const deterministicE2e = isDeterministicE2eMode(process.env);
  const liveModeStatus = resolveInteractiveModeStatus(
    resolveAiRuntimeConfig(process.env),
    process.env.WRONGWORLDS_DISABLE_LIVE === "1",
  );
  const [params, evidenceSummary, availableGamefrontAssets] = await Promise.all([
    searchParams,
    loadFinalEvaluationSummary(),
    loadAvailableGamefrontAssets(),
  ]);
  return (
    <SignalCityExperience
      deterministicE2e={deterministicE2e}
      initialJudgeMode={params.mode === "judge"}
      evidenceSummary={evidenceSummary}
      liveModeStatus={liveModeStatus}
      availableGamefrontAssets={availableGamefrontAssets}
    />
  );
}
