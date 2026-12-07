#!/usr/bin/env node
// Repository checks. Fails when:
//   - a relative path in an HTML, CSS or JS file points at a file that is not there;
//   - package.json names a file (exports, files, style, main) that is not there;
//   - a --mb-* variable used by css/ is not defined in tokens/tokens.css;
//   - tokens/tokens.dtcg.json is stale;
//   - any shipped text contains an old address, a local file path or an e-mail address.
// Node >= 20, no dependencies. Run from anywhere: node scripts/check.mjs
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, join, relative, resolve, extname } from "node:path"
import { spawnSync } from "node:child_process"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const SELF = "scripts/check.mjs"
const SKIP_DIRS = new Set([".git", "node_modules"])
const TEXT = new Set([".html", ".css", ".js", ".mjs", ".json", ".svg", ".md", ".txt", ".yml", ".yaml"])
const problems = []
const fail = (file, message) => problems.push(`${file}: ${message}`)

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else out.push(relative(root, path).split("\\").join("/"))
  }
  return out
}
const files = walk(root)
const text = (file) => readFileSync(join(root, file), "utf8")
const isLocal = (ref) => ref && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref) && !ref.includes("${")
const clean = (ref) => ref.split("#")[0].split("?")[0]
function mustExist(file, ref, base) {
  if (!isLocal(ref)) return
  const target = clean(ref)
  if (!target) return
  if (target.startsWith("/")) return fail(file, `absolute path "${ref}" breaks under a project subpath`)
  const full = resolve(root, base, decodeURI(target))
  if (!full.startsWith(root)) return fail(file, `"${ref}" leaves the repository`)
  if (!existsSync(full)) fail(file, `"${ref}" does not exist`)
}

// 1. Relative paths.
for (const file of files) {
  const ext = extname(file)
  const dir = dirname(file)
  if (ext === ".html") {
    const body = text(file)
    for (const m of body.matchAll(/\b(?:href|src|poster)\s*=\s*"([^"]*)"/g)) mustExist(file, m[1], dir)
    const ids = new Set([...body.matchAll(/\bid\s*=\s*"([^"]+)"/g)].map((m) => m[1]))
    const scripted = /<script\b[^>]*\bsrc=/.test(body) // pages that build their sections at run time
    if (!scripted) for (const m of body.matchAll(/\bhref\s*=\s*"#([^"]+)"/g)) if (!ids.has(m[1])) fail(file, `"#${m[1]}" has no target on the page`)
  }
  if (ext === ".css") {
    const body = text(file).replace(/\/\*[\s\S]*?\*\//g, "")
    for (const m of body.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"']*))\s*\)/g)) mustExist(file, (m[1] ?? m[2] ?? m[3]).trim(), dir)
    for (const m of body.matchAll(/@import\s+(?:"([^"]+)"|'([^']+)')/g)) mustExist(file, m[1] ?? m[2], dir)
  }
  if (ext === ".js" && file.startsWith("guide/")) {
    // The guide's script runs from index.html, so its paths are relative to the repository root.
    const body = text(file)
    for (const m of body.matchAll(/\b(?:href|src)=\\?"([^"\\]+)\\?"/g)) mustExist(file, m[1], ".")
    for (const m of body.matchAll(/["'`]((?:tokens|css|fonts|brand|evidence|guide|examples)\/[\w./-]+\.[a-z0-9]+)["'`]/g)) mustExist(file, m[1], ".")
  }
  if (ext === ".json" && file.startsWith("evidence/")) {
    for (const m of text(file).matchAll(/"artifact":\s*"([^"]+)"/g)) mustExist(file, m[1], ".")
  }
}
for (let i = 1; i <= 4; i++) mustExist("guide/offline.js", `brand/figure-${i}.svg`, ".")

// 2. package.json.
const pkg = JSON.parse(text("package.json"))
for (const [key, target] of Object.entries(pkg.exports ?? {})) {
  if (target.includes("*")) {
    const folder = target.slice(0, target.indexOf("*"))
    if (!existsSync(join(root, folder))) fail("package.json", `exports["${key}"] points at missing folder ${folder}`)
  } else if (!existsSync(join(root, target))) fail("package.json", `exports["${key}"] points at missing file ${target}`)
}
for (const entry of pkg.files ?? []) if (!existsSync(join(root, entry))) fail("package.json", `files entry "${entry}" does not exist`)
for (const key of ["style", "main"]) if (pkg[key] && !existsSync(join(root, pkg[key]))) fail("package.json", `"${key}" points at missing file ${pkg[key]}`)
const shipped = (file) => (pkg.files ?? []).some((entry) => file === entry || file.startsWith(entry + "/"))
for (const target of Object.values(pkg.exports ?? {})) {
  const path = target.replace(/^\.\//, "").replace(/\*.*$/, "")
  if (path !== "package.json" && !shipped(path.replace(/\/$/, "")) && !shipped(path)) fail("package.json", `export ${target} is outside "files"`)
}

// 3. Token variables used by the consumable CSS.
const defined = new Set([...text("tokens/tokens.css").matchAll(/(--mb-[\w-]+)\s*:/g)].map((m) => m[1]))
for (const file of files.filter((f) => f.startsWith("css/") && f.endsWith(".css"))) {
  for (const m of text(file).matchAll(/var\(\s*(--mb-[\w-]+)/g)) if (!defined.has(m[1])) fail(file, `${m[1]} is not defined in tokens/tokens.css`)
}

// 4. The consumable CSS and the examples must not depend on the guide.
for (const file of files.filter((f) => (f.startsWith("css/") || f.startsWith("examples/")) && TEXT.has(extname(f)))) {
  if (/(?:\.\.\/|["'(])guide\//.test(text(file))) fail(file, "refers to guide/ (the guide is not part of the consumable files)")
}

// 5. DTCG export is current.
const dtcg = spawnSync(process.execPath, [join(root, "scripts/build-dtcg.mjs"), "--check"], { encoding: "utf8" })
if (dtcg.status !== 0) fail("tokens/tokens.dtcg.json", (dtcg.stderr || dtcg.stdout).trim())

// 6. Forbidden text. Every text file the repository ships is read; \uXXXX escapes in scripts are decoded first.
const FORBIDDEN = [
  [/mirabase\.dev/i, "old domain; use mirabase.io"],
  [/\/Users\/|\/home\/[\w-]+\/|[A-Z]:\\\\Users/, "local file path"],
  [/[\w.+-]+@[\w-]+\.[a-z]{2,}/i, "e-mail address"],
]
const ALLOW = [
  // Scoped package names read like e-mail addresses.
  [/^(?:package\.json|README\.md|CHANGELOG\.md|CONTRIBUTING\.md)$/, /@mirabase\/design-system/g],
]
for (const file of files) {
  if (file === SELF || !TEXT.has(extname(file))) continue
  let body = text(file)
  if (/\.m?js$/.test(file)) body = body.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
  body = body.replace(/data:[a-z]+\/[a-z0-9+.-]+;base64,[A-Za-z0-9+/=]+/g, "")
  for (const [where, what] of ALLOW) if (where.test(file)) body = body.replace(what, "")
  for (const [pattern, why] of FORBIDDEN) {
    const m = pattern.exec(body)
    if (m) fail(file, `forbidden text "${m[0]}" (${why})`)
  }
}

if (problems.length) {
  console.error(problems.join("\n"))
  console.error(`\n${problems.length} problem${problems.length === 1 ? "" : "s"}`)
  process.exit(1)
}
console.log(`checked ${files.length} files: paths, package.json, token variables, DTCG export and forbidden text are fine`)
