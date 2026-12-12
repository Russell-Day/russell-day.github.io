// Check the files that will actually be published, including prerendered HTML
// and JavaScript chunks. Do not echo potentially sensitive values on failure.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const privateFile = /(?:^|\/)(?:[^/]*\.local\.json|fit\.json|sources\.json|[^/]*\.sqlite(?:-\w+)?|[^/]*\.jsonl)$/i;
const privateField = /(?:^|[{,])\s*["']?(?:perPercent|diagnostics|risePoints|pooled|bySlug|measuredLow|crossChecks|periods|fitted|session_id|account_id|cache_read|cache_write|aaKeyFile|mix)["']?\s*:/m;
const fittedAllowance = /\b(?:weekly|session)["']?\s*:\s*\d/;
const personalCopy = /\b(?:my (?:logs|calls|accounts?|subscription|usage history)|I used a trial|measured weeks|it was not measured|\d+ (?:accounts?|subscriptions?)\b|\d+ (?:periods?|accounts?) \()/i;

export function checkPublic(root) {
  for (const file of readdirSync(root, { recursive: true })) {
    if (privateFile.test(file.replaceAll(path.sep, "/"))) throw new Error("Local measurement file in build");
    if (!/\.(?:html|js|json|map)$/i.test(file)) continue;
    const content = readFileSync(path.join(root, file), "utf8");
    if (privateField.test(content) || fittedAllowance.test(content) || personalCopy.test(content)) {
      throw new Error("Private usage data detected in build");
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  checkPublic("dist");
  console.log("Usage privacy check passed");
}
