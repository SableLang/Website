# Writing the Sable book

The book at `/docs` is the Sable equivalent of _The Swift Programming Language_: a welcome and a tour, a **Language
Guide** that builds the language up one idea at a time, and a **Language Reference** that states each part of it
completely. Each chapter is one Markdown file, `src/app/docs/book/<slug>.md`, listed in reading order in
`src/app/docs/book/chapters.ts` (which also holds its title and one-line description: the page shows those, so a
chapter's Markdown starts straight in with its text, **no `#` title**).

## Sources of truth

Everything stated must be true of Sable as it is in the language repository (`../../Sable` from this site, i.e.
`/Users/jiu/Projects/Sable`):

- `spec/SYNTAX.md`: the reference, construct by construct. The primary source.
- `spec/lexical.md`, `spec/grammar.ebnf`: lexical rules and the formal grammar.
- `docs/01-overview.md` (design), `docs/02-memory-model.md`, `docs/03-type-system.md`, `docs/05-toolchain.md`
  (the `sable` command and manifests), `docs/06-runtime-and-stdlib.md` (reflection §6.3, derivation §6.5),
  `docs/08-source-generators.md`.
- `examples/*.sb`, `tests/programs`, `tests/lib`, `lib/` for real, compiling code.

Never invent syntax or library API. When unsure whether something exists, grep `lib/`, `tests/` and `examples/`. If a
spec section says something is "not built yet", say so or leave it out; don't present it as working.

## Voice

- Plain, direct, second person ("you write…", "Sable checks…"). Short paragraphs. Explain _why_ where the design
  differs from Swift, C# or Rust, in a sentence, not an essay.
- Teach with examples: introduce an idea in a sentence, show a small complete example, then explain what it did.
  Prefer realistic names (`Temperature`, `Inventory`, `parseHeader`) to `foo`/`bar`.
- The guide is progressive: a chapter may use only what earlier chapters introduced (forward-link otherwise:
  "covered in [Generics](/docs/generics)").
- The reference is exhaustive and terse: every form, every rule, tables welcome, fewer narrative examples.
- Diagnostic codes (`S3062`) may be mentioned in parentheses where the spec gives them; `sable explain S3062` prints
  the full explanation.
- British spelling where the spec uses it (initialiser, behaviour), but keep code identifiers as they are.
- Don't copy the spec's sentences wholesale; rewrite for a reader learning the language. The spec is dense and
  terse — expand it into teaching prose with examples.

## Markdown conventions

- Start with one or two paragraphs of introduction, then `##` sections (they become the page's outline), `###` for
  subsections. No `#` heading.
- Code fences are tagged: ` ```sable ` for Sable, ` ```bash ` for shell commands, ` ```text ` for program output
  and diagnostics, ` ```ebnf ` for grammar. Show output after code where it helps, as a `text` block or as a
  `// prints …` comment.
- Sable code follows `sable fmt` style: 4-space indent, `{` on the same line, no semicolons.
- Callouts are block quotes that start with a bold label: `> **Note:** …`, `> **Tip:** …`, `> **Warning:** …`.
  Use them sparingly: a handful per chapter at most.
- Link other chapters as `/docs/<slug>` and their sections as `/docs/<slug>#<heading-id>` (the id is the heading
  lowercased, punctuation dropped, spaces to `-`).
- Tables use GFM pipes. Keep lines of prose unwrapped or wrapped at 120 — either is fine.
- Typical length: a guide chapter 250–600 lines, a reference chapter as long as it needs to be complete.
