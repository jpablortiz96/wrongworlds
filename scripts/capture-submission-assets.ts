import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";

function run(command: string, args: readonly string[], environment: NodeJS.ProcessEnv): void {
  const result = spawnSync(command, args, {
    cwd: process.cwd(),
    env: environment,
    stdio: "inherit",
    shell: false,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const environment: NodeJS.ProcessEnv = {
  ...process.env,
  WRONGWORLDS_DISABLE_LIVE: "1",
  WRONGWORLDS_E2E_OFFLINE: "1",
  WRONGWORLDS_E2E_PORT: process.env.WRONGWORLDS_E2E_PORT?.trim() || "3260",
};
const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error("npm_execpath is required to run the deterministic capture pipeline.");

rmSync(path.join(process.cwd(), ".next", "cache", "images"), { recursive: true, force: true });
run(process.execPath, [npmCli, "run", "gamefront:assets"], environment);
run(process.execPath, [npmCli, "exec", "--", "playwright", "test", "tests/e2e/submission-assets.spec.ts", "--reporter=list"], environment);
run(process.execPath, [npmCli, "exec", "--", "tsx", "scripts/validate-submission-assets.ts"], environment);
