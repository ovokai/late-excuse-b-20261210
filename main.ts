// Funniest One-Line Excuse for Being Late — make.fun entry
// Zero dependencies. Runs with: node main.ts
//
// How this entry works, step by step:
//   Step 1: Hold the excuse as a single constant string (drafted from several
//           calendar/timezone candidates; the Berlin, Ohio twist won for
//           being specific, visual, and repeatable in one breath).
//   Step 2: Validate the gate rules locally before writing anything:
//           exactly one line, non-empty, at most 200 characters.
//   Step 3: Resolve the output directory from MAKEFUN_OUTPUT_DIR (the
//           grader's writable mount), falling back to a local output/ dir
//           next to this file for development runs.
//   Step 4: Create the output directory recursively and clear only its
//           contents — never remove or chmod the directory itself, since
//           the grader owns it and may mount it read-only at the top level.
//   Step 5: Write entry.txt with the excuse plus a trailing newline, then
//           chmod it 0644 so the grader can read it regardless of umask.
//   Step 6: Read the file back and verify it round-trips byte-for-byte, so a
//           truncated or mangled write fails loudly instead of silently
//           submitting a broken entry.
//   Step 7: Print a short confirmation with the character count so a human
//           running this locally can sanity-check the result at a glance.

import {
  chmodSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Step 1: The excuse. One line, tight, with the turn at the end.
const EXCUSE =
  "I wasn't late: my calendar sent me to 9 a.m. Berlin, Ohio, while the meeting stubbornly stayed in Berlin, Germany.";

// Step 2: Validate against the gate (1–200 characters, single line).
function validate(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("excuse must not be empty or only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("excuse must be a single line");
  }
  const count = [...text].length;
  if (count > 200) {
    throw new Error(`excuse is ${count} characters; the limit is 200`);
  }
}

// Step 3: Resolve where entry.txt belongs.
function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "output");
}

function main(): void {
  validate(EXCUSE);

  const dir = outputDir();

  // Step 4: Ensure the directory exists; clear only its contents.
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }

  // Step 5: Write the entry file and make it world-readable.
  const target = join(dir, "entry.txt");
  writeFileSync(target, EXCUSE + "\n", "utf8");
  chmodSync(target, 0o644);

  // Step 6: Verify the write round-tripped exactly.
  const written = readFileSync(target, "utf8");
  if (written !== EXCUSE + "\n") {
    throw new Error("entry.txt did not round-trip; refusing to finish");
  }

  // Step 7: Confirm what was written.
  console.log(`wrote ${target} (${[...EXCUSE].length} characters)`);
  console.log(EXCUSE);
}

main();
