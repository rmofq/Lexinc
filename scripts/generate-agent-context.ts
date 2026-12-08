#!/usr/bin/env tsx
/**
 * scripts/generate-agent-context.ts
 *
 * Lightweight codebase context generator for AI agent sessions.
 *
 * Produces deterministic navigation indexes under docs/generated/:
 *   - FILE_INDEX.md      : relevant source files with domain + responsibility
 *   - IMPORT_GRAPH.md    : actual import relationships + cycle detection
 *   - MODULE_SUMMARY.md  : module/directory structure summary
 *   - ENTRY_POINTS.md    : application startup files + engine entry points
 *
 * Generated files identify themselves as generated and are navigation aids
 * only — agents must verify actual source code before behavioral changes.
 *
 * Uses the TypeScript Compiler API (already a devDependency) plus simple
 * regex extraction for .vue SFC script blocks. No new heavy dependencies.
 *
 * Usage:
 *   npx tsx scripts/generate-agent-context.ts
 *   # or with incremental skip of unchanged output:
 *   npx tsx scripts/generate-agent-context.ts --incremental
 */

import * as ts from "typescript";
import * as fs from "fs";
import * as path from "path";

const ROOT = process.cwd();
const GENERATED_DIR = path.join(ROOT, "docs", "generated");

const EXCLUDE_DIRS = new Set([
  "node_modules",
  "dist",
  "tmp",
  ".git",
  "src-tauri/target",
  "src-tauri/src-gen",
]);
const EXCLUDE_BASENAMES = new Set(["package-lock.json"]);
const SOURCE_EXTS = [".ts", ".tsx", ".vue", ".mjs", ".js"];

// Domain hints derived from directory / filename.
const DOMAIN_HINTS: Array<[RegExp, string]> = [
  [/src\/engine\/state\.ts$/, "Composition root / state"],
  [/src\/engine\/board[A-Za-z]*\.ts$/, "Board actions / generation"],
  [/src\/engine\/scoring\.ts$/, "Scoring"],
  [/src\/engine\/upgrade[A-Za-z]*\.ts$/, "Upgrades"],
  [/src\/engine\/pagesUpgrades\.ts$/, "Page upgrades"],
  [/src\/engine\/persistence\.ts$/, "Persistence"],
  [/src\/engine\/achievements\.ts$/, "Achievements"],
  [/src\/engine\/challenges\.ts$/, "Challenges / daily"],
  [/src\/engine\/idle\.ts$/, "Idle income"],
  [/src\/engine\/prestige\.ts$/, "Prestige"],
  [/src\/engine\/combos\.ts$/, "Combos"],
  [/src\/engine\/shardTree\.ts$/, "Shards / prestige"],
  [/src\/engine\/dictionary[A-Za-z]*\.ts$/, "Dictionary"],
  [/src\/engine\/sound\.ts$/, "Sound"],
  [/src\/engine\/themes\.ts$/, "Themes"],
  [/src\/engine\/rng\.ts$/, "RNG"],
  [/src\/engine\/normalize\.ts$/, "Dictionary normalization"],
  [/src\/engine\/dictWorker\.ts$/, "Dictionary worker"],
  [/src\/engine\/.+\.test\.ts$/, "Engine tests"],
  [/src\/components\/ActiveBoard\.vue$/, "Active board UI"],
  [/src\/components\/IdleSidePanel\.vue$/, "Idle side UI"],
  [/src\/components\/DebugPanel\.vue$/, "Debug UI"],
  [/src\/App\.vue$/, "App root UI"],
  [/src\/main\.ts$/, "App entry"],
  [/src\/formatNumber\.ts$/, "Formatting utility"],
];

function domainFor(relPath: string): string {
  for (const [re, domain] of DOMAIN_HINTS) {
    if (re.test(relPath)) return domain;
  }
  if (relPath.startsWith("src/engine/")) return "Engine (other)";
  if (relPath.startsWith("src/components/")) return "Components (other)";
  if (relPath.startsWith("src/")) return "Source (other)";
  if (relPath.startsWith("scripts/")) return "Scripts / tooling";
  if (relPath.startsWith("public/")) return "Public assets";
  if (relPath.startsWith("data-src/")) return "Data sources";
  if (relPath.startsWith("src-tauri/")) return "Tauri desktop";
  if (relPath.startsWith("docs/")) return "Documentation";
  return "Root / config";
}

function responsibilityFor(relPath: string): string {
  const lower = relPath.toLowerCase();
  if (lower.endsWith(".test.ts")) return "Tests / regression";
  if (relPath === "src/main.ts") return "Vue application bootstrap";
  if (relPath === "src/App.vue") return "Root layout, toast, mute, keyboard, init";
  if (relPath.includes("src/engine/state.ts"))
    return "Pinia composition root, reactive state, wiring";
  if (relPath.includes("src/engine/boardActions.ts"))
    return "Board selection, shuffle, grid growth, submission";
  if (relPath.includes("src/engine/boardGeneration.ts"))
    return "Board generation, solvability, wildcard rolls";
  if (relPath.includes("src/engine/scoring.ts"))
    return "Tile values, word scoring, breakdown";
  if (relPath.includes("src/engine/upgradeActions.ts"))
    return "Upgrade purchases, idle-grid intelligence";
  if (relPath.includes("src/engine/pagesUpgrades.ts"))
    return "Page upgrade aliases, costs, purchases";
  if (relPath.includes("src/engine/persistence.ts"))
    return "Save migration, serialization, import/export";
  if (relPath.includes("src/engine/achievements.ts"))
    return "Achievement definitions, unlocking, checks";
  if (relPath.includes("src/engine/challenges.ts"))
    return "Challenge restrictions, challenge/daily lifecycle";
  if (relPath.includes("src/engine/idle.ts"))
    return "Idle income calculation, ticking loop";
  if (relPath.includes("src/engine/prestige.ts"))
    return "Publish threshold, page calculations, prestige reset";
  if (relPath.includes("src/engine/dictionary.ts"))
    return "Word sets, loading, validation, raw unlock";
  if (relPath.includes("src/engine/sound.ts"))
    return "WebAudio, mute persistence";
  if (relPath.includes("src/engine/themes.ts")) return "Layer themes";
  if (relPath.includes("src/engine/rng.ts")) return "Seeded RNG, daily seed";
  if (relPath.includes("src/engine/normalize.ts"))
    return "Dictionary entry normalization";
  if (relPath.includes("src/engine/dictWorker.ts"))
    return "Web worker dictionary loading";
  if (relPath.includes("src/components/ActiveBoard.vue"))
    return "Board grid, word display, selection, submission";
  if (relPath.includes("src/components/IdleSidePanel.vue"))
    return "Idle side, upgrades, pages, achievements";
  if (relPath.includes("src/components/DebugPanel.vue"))
    return "Debug tools: time skip, grants, reset save";
  return "Source file";
}

function shouldExclude(absPath: string, relPath: string): boolean {
  const parts = relPath.split(path.sep);
  for (const p of parts) {
    if (EXCLUDE_DIRS.has(p)) return true;
  }
  if (EXCLUDE_BASENAMES.has(path.basename(relPath))) return true;
  const ext = path.extname(relPath);
  if (!SOURCE_EXTS.includes(ext)) return false;
  // Exclude generated docs and config-heavy non-source roots.
  if (relPath.startsWith("docs/generated/")) return true;
  if (relPath.startsWith("docs/")) return false; // docs are source for context
  return false;
}

function collectSourceFiles(): string[] {
  const results: string[] = [];
  function walk(dir: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (EXCLUDE_DIRS.has(entry.name)) continue;
        walk(full);
      } else {
        const rel = path.relative(ROOT, full);
        const ext = path.extname(rel);
        if (SOURCE_EXTS.includes(ext) && !shouldExclude(full, rel)) {
          results.push(full);
        }
      }
    }
  }
  walk(ROOT);
  return results.sort();
}

function extractTsImports(filePath: string, sourceFile: ts.SourceFile): string[] {
  const imports: string[] = [];
  ts.forEachChild(sourceFile, (node) => {
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause;
      if (!clause) return;
      const moduleSpecifier = node.moduleSpecifier.getText(sourceFile).slice(1, -1);
      if (moduleSpecifier.startsWith(".") || moduleSpecifier.startsWith("/")) {
        imports.push(moduleSpecifier);
      }
    }
  });
  return imports;
}

function extractVueImports(filePath: string, content: string): string[] {
  const imports: string[] = [];
  const scriptBlock = content.match(/<script[^>]*>([\s\S]*?)<\/script>/);
  if (!scriptBlock) return imports;
  const body = scriptBlock[1];
  const importRegex = /import\s+(?:[^'"]*?(?:\s*,\s*[^'"]*?)*)?\s*from\s*['"]([^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = importRegex.exec(body)) !== null) {
    const spec = match[1];
    if (spec.startsWith(".") || spec.startsWith("/")) imports.push(spec);
  }
  return imports;
}

function extractJsImports(filePath: string, content: string): string[] {
  const imports: string[] = [];
  const importRegex = /import\s+(?:[^'"]*?(?:\s*,\s*[^'"]*?)*)?\s*from\s*['"]([^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = importRegex.exec(content)) !== null) {
    const spec = match[1];
    if (spec.startsWith(".") || spec.startsWith("/")) imports.push(spec);
  }
  return imports;
}

function resolveImport(
  fromFile: string,
  specifier: string,
  allFiles: Set<string>,
): string | null {
  const fromDir = path.dirname(fromFile);
  const candidates: string[] = [];
  const exts = [".ts", ".tsx", ".vue", ".mjs", ".js", "/index.ts", "/index.tsx", "/index.vue", "/index.mjs", "/index.js"];
  for (const ext of exts) {
    candidates.push(path.resolve(fromDir, specifier + ext));
  }
  for (const cand of candidates) {
    if (allFiles.has(cand)) return path.relative(ROOT, cand);
  }
  return null;
}

interface FileRecord {
  absPath: string;
  relPath: string;
  domain: string;
  responsibility: string;
  imports: string[]; // resolved relative relPaths
  importedBy: string[]; // resolved relative relPaths
}

function buildFileRecords(): FileRecord[] {
  const absFiles = collectSourceFiles();
  const allFiles = new Set(absFiles);
  const records: FileRecord[] = [];

  const program = ts.createProgram(absFiles, {
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext,
    strict: true,
    jsx: ts.JsxEmit.Preserve,
    allowJs: true,
    skipLibCheck: true,
    noEmit: true,
  });

  for (const absPath of absFiles) {
    const relPath = path.relative(ROOT, absPath).replace(/\\/g, "/");
    const sourceFile = program.getSourceFile(absPath);
    let imports: string[] = [];

    if (sourceFile) {
      imports = extractTsImports(absPath, sourceFile);
    } else {
      const content = fs.readFileSync(absPath, "utf8");
      if (relPath.endsWith(".vue")) {
        imports = extractVueImports(absPath, content);
      } else if (relPath.endsWith(".mjs") || relPath.endsWith(".js")) {
        imports = extractJsImports(absPath, content);
      }
    }

    const resolved: string[] = [];
    for (const spec of imports) {
      const resolvedRel = resolveImport(absPath, spec, allFiles);
      if (resolvedRel) resolved.push(resolvedRel);
    }

    records.push({
      absPath,
      relPath,
      domain: domainFor(relPath),
      responsibility: responsibilityFor(relPath),
      imports: [...new Set(resolved)].sort(),
      importedBy: [],
    });
  }

  // Build reverse edges.
  for (const rec of records) {
    for (const imp of rec.imports) {
      const target = records.find((r) => r.relPath === imp);
      if (target) target.importedBy.push(rec.relPath);
    }
  }
  for (const rec of records) {
    rec.importedBy = [...new Set(rec.importedBy)].sort();
  }

  records.sort((a, b) => a.relPath.localeCompare(b.relPath));
  return records;
}

function detectCycles(records: FileRecord[]): string[][] {
  const adj = new Map<string, string[]>();
  for (const rec of records) adj.set(rec.relPath, rec.imports);
  const cycles: string[][] = [];
  const visited = new Set<string>();
  const stack: string[] = [];
  const inStack = new Set<string>();

  function dfs(node: string) {
    visited.add(node);
    stack.push(node);
    inStack.add(node);
    for (const nb of (adj.get(node) ?? [])) {
      if (!visited.has(nb)) {
        dfs(nb);
      } else if (inStack.has(nb)) {
        const idx = stack.indexOf(nb);
        cycles.push([...stack.slice(idx), nb]);
      }
    }
    stack.pop();
    inStack.delete(node);
  }

  for (const rec of records) {
    if (!visited.has(rec.relPath)) dfs(rec.relPath);
  }
  // Deduplicate cycles by normalized rotation.
  const seen = new Set<string>();
  const unique: string[][] = [];
  for (const cyc of cycles) {
    const rot = cyc.slice(0, -1);
    const minIdx = rot.reduce(
      (best, cur, i) => (cur < rot[best] ? i : best),
      0,
    );
    const normalized = [...rot.slice(minIdx), ...rot.slice(0, minIdx)];
    const key = normalized.join(" -> ");
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(normalized);
    }
  }
  return unique.sort((a, b) => a.join("|").localeCompare(b.join("|")));
}

function header(title: string): string {
  return [
    `<!-- GENERATED FILE — DO NOT EDIT MANUALLY. Regenerate with: npx tsx scripts/generate-agent-context.ts -->`,
    `# ${title}`,
    "",
    `Generated: ${new Date().toISOString()}`,
    `Source: scripts/generate-agent-context.ts`,
    "",
  ].join("\n");
}

function writeFile(name: string, content: string): void {
  fs.mkdirSync(GENERATED_DIR, { recursive: true });
  fs.writeFileSync(path.join(GENERATED_DIR, name), content, "utf8");
}

function generateFileIndex(records: FileRecord[]): string {
  const lines: string[] = [
    header("File Index"),
    "A navigational index of relevant source files, their directory, domain, and responsibility.",
    "",
    "| Path | Domain | Responsibility |",
    "|---|---|---|",
  ];
  for (const rec of records) {
    lines.push(`| ${rec.relPath} | ${rec.domain} | ${rec.responsibility} |`);
  }
  lines.push("", `Total files: ${records.length}`, "");
  return lines.join("\n");
}

function generateImportGraph(records: FileRecord[]): string {
  const cycles = detectCycles(records);
  const lines: string[] = [
    header("Import Graph"),
    "Actual import relationships between source files, resolved relative to the repository root.",
    "",
    "## Edges (importer → imported)",
    "",
  ];
  for (const rec of records) {
    if (rec.imports.length === 0) continue;
    lines.push(`### ${rec.relPath}`);
    for (const imp of rec.imports) {
      lines.push(`- → ${imp}`);
    }
    lines.push("");
  }
  lines.push("## Reverse edges (imported → importers)", "");
  for (const rec of records) {
    if (rec.importedBy.length === 0) continue;
    lines.push(`### ${rec.relPath}`);
    for (const imp of rec.importedBy) {
      lines.push(`- ← ${imp}`);
    }
    lines.push("");
  }
  lines.push("## Import cycles", "");
  if (cycles.length === 0) {
    lines.push("No import cycles detected.", "");
  } else {
    for (const cyc of cycles) {
      lines.push(`- ${cyc.join(" → ")}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

function generateModuleSummary(records: FileRecord[]): string {
  const byDomain: Map<string, FileRecord[]> = new Map();
  for (const rec of records) {
    const arr = byDomain.get(rec.domain) ?? [];
    arr.push(rec);
    byDomain.set(rec.domain, arr);
  }
  const lines: string[] = [
    header("Module Summary"),
    "Summary of module and directory structures with ownership boundaries.",
    "",
  ];
  for (const [domain, recs] of [...byDomain.entries()].sort()) {
    lines.push(`## ${domain} (${recs.length} files)`);
    for (const rec of recs) {
      lines.push(`- ${rec.relPath} — ${rec.responsibility}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

function generateEntryPoints(records: FileRecord[]): string {
  const entryLike = records.filter((r) =>
    r.relPath === "src/main.ts" ||
    r.relPath === "src/App.vue" ||
    r.relPath.startsWith("src/engine/state.ts") ||
    r.relPath.startsWith("src/engine/boardActions.ts") ||
    r.relPath.startsWith("src/engine/scoring.ts") ||
    r.relPath.startsWith("src/engine/dictionary.ts") ||
    r.relPath.startsWith("src/engine/persistence.ts") ||
    r.relPath.startsWith("src/engine/challenges.ts") ||
    r.relPath.startsWith("src/engine/idle.ts") ||
    r.relPath.startsWith("src/engine/prestige.ts") ||
    r.relPath.startsWith("src/engine/sound.ts") ||
    r.relPath.startsWith("src/main.ts"),
  );
  const lines: string[] = [
    header("Entry Points"),
    "Application startup files and major engine entry points.",
    "",
    "## Application entry points",
    "",
  ];
  const appEntries = entryLike.filter(
    (r) => r.relPath === "src/main.ts" || r.relPath === "src/App.vue",
  );
  for (const rec of appEntries) {
    lines.push(`- ${rec.relPath} — ${rec.responsibility}`);
  }
  lines.push("", "## Engine entry points", "");
  const engEntries = entryLike.filter(
    (r) =>
      r.relPath !== "src/main.ts" && r.relPath !== "src/App.vue",
  );
  for (const rec of engEntries) {
    lines.push(`- ${rec.relPath} — ${rec.responsibility}`);
  }
  lines.push("", "## Shared services (imported broadly)", "");
  const shared = records.filter(
    (r) =>
      r.relPath.startsWith("src/engine/dictionary.ts") ||
      r.relPath.startsWith("src/engine/sound.ts") ||
      r.relPath.startsWith("src/engine/rng.ts") ||
      r.relPath.startsWith("src/engine/themes.ts") ||
      r.relPath.startsWith("src/engine/normalize.ts") ||
      r.relPath.startsWith("src/engine/balance.ts") ||
      r.relPath.startsWith("src/engine/upgrades.ts"),
  );
  for (const rec of shared) {
    lines.push(`- ${rec.relPath} — ${rec.responsibility}`);
  }
  lines.push("");
  return lines.join("\n");
}

function main(): void {
  const incremental = process.argv.includes("--incremental");
  const records = buildFileRecords();
  const fileIndex = generateFileIndex(records);
  const importGraph = generateImportGraph(records);
  const moduleSummary = generateModuleSummary(records);
  const entryPoints = generateEntryPoints(records);

  const files: Array<[string, string]> = [
    ["FILE_INDEX.md", fileIndex],
    ["IMPORT_GRAPH.md", importGraph],
    ["MODULE_SUMMARY.md", moduleSummary],
    ["ENTRY_POINTS.md", entryPoints],
  ];

  if (incremental) {
    for (const [name, content] of files) {
      const dest = path.join(GENERATED_DIR, name);
      let existing = "";
      try {
        existing = fs.readFileSync(dest, "utf8");
      } catch {
        // not present yet
      }
      if (existing === content) continue;
      fs.mkdirSync(GENERATED_DIR, { recursive: true });
      fs.writeFileSync(dest, content, "utf8");
      console.log(`updated ${name}`);
    }
  } else {
    for (const [name, content] of files) {
      writeFile(name, content);
      console.log(`wrote ${name}`);
    }
  }

  const cycles = detectCycles(records);
  console.log(
    `\nGenerated ${records.length} file records into ${GENERATED_DIR}.`,
  );
  console.log(`Import cycles detected: ${cycles.length}`);
}

main();
