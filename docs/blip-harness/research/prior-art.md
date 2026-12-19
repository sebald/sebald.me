# Prior art: design systems, coding agents, and how to measure them

Researched 2026-12-15. Every URL under "Sources" was fetched and read (page text or arXiv abstract page), except where marked "abstract only" or "paywalled". Dates are the dates the pages state. Items I only saw in search results and did not read are listed at the end, apart from the sources, so nothing in the argument rests on them.

## 1. Coverage map

Public code (repos, plugins, linters) is in [`harnesses-oss.md`](harnesses-oss.md); it moves the per-edit hook and fix-carrying validators from "partly covered" to covered in code, and adds one rules catalog, one tested gap mechanism and one pre-committed null result.

| Theme                                                                                        | Status                  | What exists / what is missing                                                                                                                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design system exposed to agents through MCP, manifests, registries, llms.txt                 | covered                 | Every large vendor ships one (Storybook, Figma, shadcn, Atlassian, Carbon, Mantine, Chakra, MUI, Polaris, Supernova, zeroheight). Cite, do not describe again. Mostly vendor writing.                                                                                                           |
| Docs format for agents (JSON vs Markdown, structured vs prose)                               | partly                  | Indeed (1,056 prompts, paywalled write-up), Sanity (JSON schema was "the key unlock"), Atlassian (DESIGN.md loses to MCP/skill). Nobody tests a pack-time generated tarball that ships next to the code.                                                                                        |
| Does it work? Measured effect of DS context on agent output                                  | partly                  | Real numbers exist (Sanity, Figma, Storybook/Reshaped, Atlassian, Open DS Bench, Bill). All are small, single-vendor, or self-graded. None pre-commits a decision rule. None reports judge-vs-hand-label agreement.                                                                             |
| Rules as data: one requirement per rule, severity, fix snippet, source, rendered and shipped | open                    | Closest: Smashing/zeroheight advice to mark "must / must not / should"; OpenAI's "error messages as remediation". No one publishes a rule corpus of this shape or tests agents against it.                                                                                                      |
| AST linter for DS conformance (invented props, tokens, structure) as the enforcement layer   | partly                  | Practice is described (Builder.io, Callstack, OpenAI, Sanity's linter tool). Sanity measured a linter plus code chunks (a11y violations down, but confounded). No one reports a 50-check validator and what it catches in agent output.                                                         |
| Per-edit hook feeding findings back                                                          | partly                  | Documented mechanism (Claude Code hooks guide), many practitioner posts, Callstack's pre-write import block. No measured comparison with and without the hook.                                                                                                                                  |
| Reviewer subagent at end of turn for DS rules                                                | open                    | Only second-hand mention of a GitHub Primer accessibility sub-agent (via Into Design Systems). Nothing measured.                                                                                                                                                                                |
| CLI vs MCP vs docs-in-node_modules for a design system                                       | partly                  | General MCP-vs-CLI evidence is plentiful and mixed (Scale Labs, Arize, Scalekit via secondary, one arXiv comparison). For design systems: one benchmark PR with n=1 per arm (all passed) and Bill.com's CLI+MCP (4 tasks, n=1). The "docs only, nothing installed" arm is not tested elsewhere. |
| Agents invent the same missing components; the DS backlog as a measurement output            | open                    | Atlassian, Figma/Coinbase and Open DS Bench all report agents re-creating or hand-rolling components. Nobody reports it as repeatable across runs, or as a backlog for the system. "Gap drafts" has no prior art found.                                                                         |
| Rules files (AGENTS.md etc.) help or not                                                     | covered                 | ETH study (no gain, +20% cost), factorial study (structure variables show no effect), Vercel (index in AGENTS.md beats skills). Cite.                                                                                                                                                           |
| Skills vs always-on vs retrieval                                                             | covered                 | Vercel eval, Atlassian eval, Anthropic skills/context-engineering posts.                                                                                                                                                                                                                        |
| Eval method: judge calibrated against hand labels                                            | partly                  | Anthropic says to calibrate; SE judge studies give agreement numbers for code correctness. Nothing for "did the UI follow this DS rule" statements. Our 77-82% is a new data point for that task.                                                                                               |
| Eval method: decision rules committed before runs, bootstrapped intervals                    | partly                  | Benchmark-audit literature argues for it. One agent paper (Dec 2026) pre-specifies five comparisons. Almost no DS or UI-agent eval does.                                                                                                                                                        |
| Eval method: audit-found bugs that flatter the treatment                                     | partly                  | Benchmark exploit/flaw audits (Berkeley RDI, ABC checklist, Anthropic's CORE-Bench example) show bugs inflate scores. A tally of the direction of bugs found within one treatment-vs-control eval is not published.                                                                             |
| UI benchmarks (Design2Code, WebGen-Bench)                                                    | covered, but off-target | They test fidelity to a screenshot or function of a page, with no design system to obey. Cite to say what they leave out.                                                                                                                                                                       |
| Game UI design systems and agents                                                            | open                    | Only tools: LGUI (an agent-oriented game UI framework, README claims only), SPRITE (mockup to Unity, abstract only). No study of agents following a game UI kit's rules.                                                                                                                        |
| Agent follows a rule it can see                                                              | partly                  | One paper (Dec 2026) shows rule violations of 33-38% even with the rule in context; restating it right before the task cut it to under 2%. Different model and domain, but it supports "docs in context are not enough".                                                                        |

## 2. What the field agrees on, and where it does not

### Agreement

- **Agents invent components and values unless they are given the system.** Without context they hand-roll buttons, hardcode colours, invent props. Sources: Storybook, Atlassian, Figma/Coinbase, Open DS Bench (41 of 57 guided generations hand-rolled controls), PayPal, Callstack. Evidence is mostly anecdote or small counts, but nobody argues the opposite.
- **Structured, queryable context beats a big prose dump.** Atlassian (DESIGN.md loads everything and loses to MCP/skill), Sanity (JSON schema, more docs "was noise"), Indeed (JSON for MCP), Anthropic (smallest high-signal set, just-in-time retrieval). Measured, but each by the vendor that built the thing.
- **More always-on text does not help much, and can cost.** ETH: context files give no gain on average and add over 20% cost. Factorial study: file size, position and architecture show no detectable effect. OpenAI: keep AGENTS.md as a ~100-line map, put the rest elsewhere.
- **Enforcement by tools beats instructions.** OpenAI (custom linters whose messages carry the fix), Builder.io (ESLint `no-restricted-imports`, agent-only strict config, anti-gaming rules), Callstack (pre-write import-blocking hook), Claude Code docs ("deterministic control" via hooks). Mostly described, rarely measured.
- **Agents follow explicit instructions; vague overviews add nothing.** ETH: agents respect instructions in context files, repository overviews give no measurable gain. Smashing/zeroheight: mark rule strength; document disallowed combinations.
- **Props and tokens should be generated from code, not written.** Storybook manifests, Smashing recommendations, Sanity, Bill.com (Storybook as source of truth, CLI and MCP built from it).
- **Evals need calibrated graders, transcript reading, and repeats.** Anthropic's eval post, the ABC checklist, Open DS Bench (single reps are "directional"), Apify's TOON test ("every headline number flipped sign between rounds").
- **CLI vs MCP is not settled; the interface matters less as models improve, and cost matters more.** Scale Labs, Arize, and the MCP-vs-CLI paper all end at "hybrid", and correctness converges in most arms.

### Disagreement or thin evidence

- **Is MCP or a CLI or a skill the right delivery?** Figma, Storybook, Atlassian, PayPal back MCP. Scalekit (secondary), Arize and Bill.com's CLI back CLI or hybrid. The only DS-specific head-to-head (a benchmark PR) had every arm pass every check, so it separated cost only, from one run each.
- **Do rules, as such, matter?** The "Guardrails Beat Guidance" paper (seen in search only, not read) reports random rules help as much as curated ones on SWE-bench; the ETH paper says generic text hurts. Neither is about design-system rules, which are checkable and specific. Open question whether DS rules behave like generic rules.
- **Whether a human-readable DS doc is enough.** Brad Frost (second-hand) says MCP returns only what is asked, so foundations such as spacing need always-on rules. Sanity says reducing agent autonomy through chunks and linting improved consistency. PayPal says static docs help "only at the margins" (anecdote).
- **Nobody has solid numbers on rule-following specifically.** Sanity, Figma, Atlassian measure build success, token cost, time, LLM-judged quality. Open DS Bench measures imports, API fidelity, token discipline, with a judge for 30%. None measures per-rule conformance over hundreds of rules.
- **Judge trust.** Figma's numbers are LLM-judged on a 1-4 scale. Bill's quality was judged internally. Sanity and Atlassian do not describe judge validation. Only Open DS Bench blinds the judge and checks claims against the diff.
- **Statistics.** Most DS evals are n=1 per cell, n=30 at best (Sanity), or unspecified. None reports intervals or pre-committed decision rules.

## 3. Sources

### 3.1 Design systems for agents: vendor and practitioner writing

**Storybook MCP for React** (Kyle Gach, Storybook; published 2026-03-23, updated 2026-09-11). https://storybook.js.org/blog/storybook-mcp-for-react/
Agents get component metadata and tests so they reuse components. Quotes benchmark figures on the Reshaped library: 12.8% better code usage, 2.76x faster, 27% fewer tokens, baseline vs MCP docs. Marketing with numbers; method not given on the page.
Use in the article: cite as the vendor claim our manifest and component docs resemble; the numbers are not reproducible from the post.

**Design Systems with Agents RFC / Reshaped experiment** (Storybook team, GitHub discussion, 2025). https://github.com/storybookjs/ds-mcp-experiment-reshaped/discussions/1
Claude generated docs for all Reshaped exports, served by a minimal MCP. Result judged by eye ("significantly better components"), $15 and 26 minutes to generate. Authors say it is "not accurate, not consistent, not exhaustive". Anecdotal.
Use in the article: cite as the origin of the manifest idea; shows how early the field is.

**Design systems and AI: Why MCP servers are the unlock** (Ana Boyer, Figma; 2025-08-06). https://www.figma.com/blog/design-systems-ai-mcp/
Vendor post. Claims a flywheel between design system and AI codegen, cites Figma's own survey (68% use AI to write code, 32% trust output). No eval.
Use in the article: background; marketing.

**Better Code, Fewer Tokens: The Benefits of Code Connect in MCP** (Tom Weightman, Figma; 2026-08-05). https://www.figma.com/blog/the-benefits-of-code-connect-in-mcp
Eval harness, 27 test cases on two React design systems, Sonnet 4.5 and Opus 4.7, LLM judges on a five-part rubric (1-4 scale). With Code Connect: median quality up one point, tokens down 29.5%, duration down 19.6%. Coverage of Code Connect was the biggest driver. Measured, vendor-run, judge not validated on the page.
Use in the article: number to compare; argue that a Likert judge on "quality" is not the same as per-rule conformance.

**Atlassian's DESIGN.md is here: what we learned testing portable design context** (Kylor Hall, Andrew Campbell, Atlassian; 2026-06-15). https://www.atlassian.com/blog/ai-at-work/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice
One task (login screen), four conditions: none, MCP, skill, DESIGN.md. Context available ~5% / ~80% / ~80% / ~30%; tokens 4.20M / 3.75M / 4.43M / 7.21M; turns 43 / 35.1 / 36 / 45.3. DESIGN.md "frequently caused agents to re-create components". Authors: "not a research paper". Measured, small, internal, no code released.
Use in the article: best prior evidence that agents rebuild components when given a how-to-reimplement doc; contrast with a docs-plus-validator setup.

**State of AI in Design Systems: Atlassian record** (third-party tracker, snapshot 2026-12-08). https://state-of-ai-in-design-systems.netlify.app/systems/atlassian-design-system
A gap analysis of Atlassian's public claims. Flags that no eval code, prompts or rubric are public. Its time figure for the no-context row (4m19s) differs from Atlassian's own post (6m19s); I trust the vendor post.
Use in the article: cite for the "no reproducible method" point only.

**How well do agents use your design system?** (PJ Onori, Sanity; 2026-08-26). https://www.sanity.io/engineering/design-system-evals
Open-source eval tool that runs Claude agents with identical prompts against Sanity UI. Success rates went from 40% to 100% (Opus), 20% to 90% (Sonnet 4.6), 3% to 47% (Haiku 4.5) after docs moved from markdown to a JSON schema. More docs plateaued or hurt ("noise"). Chunks and a linter cut accessibility violations (Sonnet 4.6, 5.1 to under 1) and lifted responsive builds from 0% to 93%, but token cost did not fall. n=30 per test; author says findings are exploratory and the aids can mask doc problems.
Use in the article: the closest practitioner eval; build on it (they stop at a few outcomes, we score rule by rule); good support for "linter feedback helps".

**open-design-system-bench** (Christoph Hellmuth, GitHub; v1.5, October 2026). https://github.com/christophhdesign/open-design-system-bench
Runs a headless coding agent against any React+TS component library. Six weighted dimensions: imports, API fidelity, token discipline, a11y static, compile (all mechanical, 70%), plus a per-task LLM rubric judge (30%) that is blind to the config and has claims checked against the diff. Reports that in 41 of 57 guided generations models hand-rolled controls (as summarised by the search result; the README's summary of method I read directly). Says single-rep scores are directional; three reps give error bars. ~$1.50 per cell.
Use in the article: nearest methodological neighbour; compare design (mechanical plus judge), argue the difference (rubric statements, hand labels, pre-committed rules).

**Docs vs CLI vs MCP benchmark (MCP-02)** (GitHub PR #53, a small DS repo; merged 2026-10-26). https://github.com/benaverill-raidon/legacyhq-design-system/pull/53
Headless Claude Code, three tasks, three arms (docs, CLI, MCP), scrubbed worktree so the agent cannot read the checks. All nine runs passed all 20 checks; docs 29 turns/$0.46, CLI 17/$0.42, MCP 43/$0.63. The author calls the differences "observations, not measured effects". 6 of 25 MCP searches returned nothing.
Use in the article: the only other DS "docs vs CLI vs MCP" run found; shows the ceiling effect when tasks are easy. Our no-cli vs cli is the same question with more power and harder checks.

**How we made our design system bilingual** (David Cai, BILL; 2026-08-17). https://www.bill.com/engineering/how-we-made-our-design-system-bilingual
CLI serving JSON docs from Storybook, MCP server built from the CLI package, plus agent skills (check sources first, no hardcoded values, escalate gaps instead of improvising). Four self-chosen tasks, one scored run each: tokens down 45% (19M to 10.4M), more consistent time, one component-choice example (radio tiles). Quality judged internally. Anecdote with numbers.
Use in the article: closest to our CLI shape and to "escalate gaps"; cite and note the evidence level.

**Stop giving AI more documentation** (Padam Sandhu, PayPal developer blog; 2026-07-13). https://developer.paypal.com/community/blog/stopgivingaimoredocumentation
Claims static docs (CLAUDE.md, .cursorrules) help "at the margins", RAG is approximate, and MCP servers for components (287) and tokens (596) fixed invented props. One person's test, no numbers on accuracy.
Use in the article: argue against or with caution; clear statement of the "queryable beats docs" belief that our eval can test.

**How to Make AI Agents Follow Your Design System** (Alice Moore, Builder.io; 2026-06-15). https://www.builder.io/blog/how-to-make-ai-agents-follow-your-design-system
Practitioner post: "your codebase is your prompt". Recommends `no-restricted-imports`, an agent-only strict lint config, discriminated unions, Stylelint strict-value for colour tokens, a compilable "golden directory", one verify command, and anti-gaming rules (no suppress comments, no deleted tests). Anecdote, one worked case.
Use in the article: background for the enforcement layer; build on (the anti-gaming point is a measured risk in our eval too, if relevant).

**Building Reliable AI Figma-to-Code Loops** (Vitaly Kuprin, Callstack; 2026-10-08, updated 2026-11-09). https://www.callstack.com/blog/building-reliable-ai-design-to-code-loops
Catalog MCP with scored matching, a binding manifest from Code Connect, a pre-write hook that blocks imports of eleven superseded packages and says what to call instead, and a screenshot loop capped at three passes. Honest limits section. A hand-counted, single, uncontrolled run found 3 to mid-20s non-DS component roles without the guardrails.
Use in the article: a hook example with actionable error text; contrast with our planned per-edit hook, which feeds findings back after the edit.

**Why Your Design System Is Not Ready for AI Agents** (Sil Bormüller, Into Design Systems; 2026-04-10). https://www.intodesignsystems.com/blog/design-system-not-ready-for-ai-agents
Conference round-up. Relays Indeed's 8-config benchmark, Brad Frost's point that MCP only returns what is asked so foundations need always-on rules (three layers: always-on, on-demand MCP, AGENTS.md), GitHub's agents limited to safe actions, Spotify Encore's split of components into layers. All second-hand talk claims.
Use in the article: the way to cite Frost without a primary source (his own post would not load, see search log).

**Agentic Design Systems: The Complete Guide** (Sil Bormüller, Into Design Systems; undated, 2026). https://www.intodesignsystems.com/agentic-design-systems
Argues the system must become infrastructure agents read, with a self-healing observe-detect-suggest-fix-learn loop. Figures are self-reported by speakers (Indeed, Spotify, GitHub Primer's MCP and a11y sub-agent, FigmaLint 26 to 100).
Use in the article: background; names the "reviewer subagent" idea in the wild.

**Context-Based Design Systems, Revisited** (TJ Pitre, Southleft; 2026-05-12). https://southleft.substack.com/p/context-based-design-systems-revisited
Thesis: "context, not data, is the unit of value". Entirely opinion; no data, and it promotes the author's own tools.
Use in the article: cite the idea (intent and rationale matter), not as evidence.

**State of AI in Design Systems 2026** (zeroheight research; 2026). https://zeroheight.com/resources/state-of-ai-in-design-systems/
Survey of 123 practitioners: 82% use AI, 50% say shadow AI causes problems, design generation satisfaction is weak. Vendor survey; self-selected.
Use in the article: context on adoption only.

**How To Make Your Design System Documentation AI-Ready** (Luke Murphy, zeroheight, in Smashing Magazine; 2026-12-08). https://smashingmagazine.com/2026/12/how-make-design-system-documentation-ai-ready/
About 1,000 agent runs with the author's free DS ARC tool, eight tasks per test, plain-HTTP reads of up to 40 pages. Props were the biggest gap (three of four systems could not answer a props question); repeated identical prompts shared only 28-61% of their words; a low machine-readability score did not predict failure. Advice: publish props from code, mark must/should, document disallowed combinations. One run per system, employer-sponsored, author dropped a grading feature for inconsistency.
Use in the article: the best-evidenced "what docs need" writing; our manifest and rule severity map straight onto it. It tests whether agents can read docs, not whether they build to them.

**Why your design system needs a story layer** (Jarvis Moore, zeroheight blog; 2026-12-09). https://zeroheight.com/blog/why-your-design-system-needs-a-story-layer/
Docs in three layers, met only when needed: the rule, the reason (a sentence), the story (a linked decision record: trigger, alternatives, evidence, cost, what would make you revisit it). People resist a system not because they can't find a component but because "when people can see a rule but not the reasoning behind it, the rule feels arbitrary". Overrides become "conversations instead of rebellions". Opinion and practice, no data; written for human readers, the body says nothing about agents (the site around it sells agent features).
Use in the article: the model of good documentation the post holds up, and the author's own practice for years. It names what a rule corpus like ours leaves out: the reason. Blip's 313 rules carry text, sometimes a source, never a why. The question it raises for agents: does a reason help where no check can see, the gap the eval found?

**Carbon MCP, Mantine llms.txt and MCP, Chakra MCP, MUI MCP, Shopify Polaris dev MCP** (see "Seen only in search" below for what I did not read).

### 3.2 Rules, enforcement, and harness writing

**Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?** (Gloaguen, Mündler, Müller, Raychev, Vechev, ETH Zürich; arXiv 2602.11988, 2026-02-12, v3 2026-09-29). https://arxiv.org/abs/2602.11988
Four agents; SWE-bench tasks with LLM-written context files, plus a new set of issues from repos with developer-written files. Context files do not generally raise success, raise cost by over 20%, and agents follow explicit instructions. Suggests files only for non-default conventions. Measured.
Use in the article: argue with care. A design system's conventions are exactly the non-default kind, so this predicts a small effect for generic text and room for specific, checkable rules.

**Instruction Adherence in Coding Agent Configuration Files: A Factorial Study of Four File-Structure Variables** (Damon McMillan; arXiv 2605.10039, 2026-05-11). https://arxiv.org/abs/2605.10039
1,650 Claude Code sessions, two TypeScript codebases, Sonnet 4.6 and Opus 4.6/4.7. File size, instruction position, file architecture and conflicts show no detectable effect after correction; compliance dropped about 5.6% per additional function generated (exploratory). Measured, preregistered-style corrections, mixed-effects.
Use in the article: strongest method comparison for "does the file layout matter"; the compliance-decay-within-a-session finding supports a per-edit hook.

**I Told You Not To: Coding Agents Break Owner Rules They Can Still See** (arXiv 2612.09551; 2026-12-06, v2 2026-12-08). https://arxiv.org/abs/2612.09551
gpt-oss-120b in an agent framework; 1,138 paired runs across five pre-specified comparisons. A rule far back in context was broken in 33% of runs, in an AGENTS file in 38%, and under 2% when restated right before the task. Compaction raised violations to 49%/84%. Measured; different model and a safety setting.
Use in the article: evidence that "the rule is in context" does not mean "followed"; motivates feedback after the edit. Not about UI.

**Agents.md outperforms skills in our agent evals** (Jude Gao, Vercel; 2026-01-27). https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals
Next.js 16 API evals: no docs 53%, skill 53% (unused in 56% of cases), skill with explicit instruction 79%, compressed 8 KB docs index in AGENTS.md 100%. Authors first removed test leakage and contradictions from their suite. No sample size, vendor, "working theory".
Use in the article: number to compare (passive context vs retrieval); also a record of eval hygiene steps.

**Raise the ceiling** (Katie Dill, Stripe; talk at Lenny and Friends Summit, 2026-09-10). https://www.youtube.com/watch?v=GLvFTMtw4Jk
An MCP over Stripe's design docs gave inconsistent results ("three people, three results"); a CLI harness on the design system, widened from components to templates and flows, made the AI "far more obedient". Caveat from the talk itself, after Christopher Alexander: a system can satisfy every rule and still be dead. Talk claims, no published measurements or code. Summarised second-hand so far: check wording against the video before quoting.
Use in the article: the origin of the work and the claim the eval tests (CLI → obedience, run-to-run consistency).

**Harness engineering: leveraging Codex in an agent-first world** (Ryan Lopopolo, OpenAI; 2026-02-11). https://openai.com/index/harness-engineering/
AGENTS.md is a ~100-line table of contents; knowledge lives in `docs/`; custom linters and structural tests enforce invariants, and "we write the error messages to inject remediation instructions into agent context". Internal case study, about a million lines and 1,500 PRs; authors warn it may not generalise.
Use in the article: the clearest statement of the harness idea we build on; our rules carry a fix snippet for the same reason.

**Effective context engineering for AI agents** (Anthropic Engineering; 2025-09-29). https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
Smallest set of high-signal tokens; just-in-time retrieval with lightweight identifiers; progressive disclosure; hybrid of upfront CLAUDE.md and runtime search. Guidance, no measurements.
Use in the article: background for the docs layout (index first, pages on demand).

**Automate actions with hooks** (Claude Code documentation; read 2026-12-15). https://code.claude.com/docs/en/hooks-guide
Hooks are shell commands run at lifecycle points for "deterministic control"; there are also prompt and agent hooks for judgement calls. Documentation, not evidence.
Use in the article: the mechanism for the planned per-edit hook and the end-of-turn reviewer.

**Demystifying evals for AI agents** (Anthropic Engineering; 2026-01-09). https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
Grade what the agent produced, not the path; calibrate LLM judges with human experts; read transcripts; partial credit; eval saturation. Examples of grader bugs moving a score from 42% to 95% (CORE-Bench). Guidance with case examples.
Use in the article: the standard to be held to; cite for "calibrate judges" and "read transcripts".

### 3.3 Delivery: MCP vs CLI vs docs

**MCP vs CLI: not a better interface by default** (Scale Labs; 2026-07-08). https://labs.scale.com/blog/mcp-vs-cli
Same backends, 50 long-horizon tasks, four interface arms, at least 4 runs per task, LLM judge on human-written rubrics, Opus 4.6/4.8 and GPT-5.4/5.5. MCP better on light tasks, CLI better on data-heavy ones; Opus 4.8 CLI averaged 42.2 turns vs 16.0 for MCP; they recommend hybrid routing. Measured, not about design systems.
Use in the article: the careful counterweight to the "CLI wins" posts.

**MCP vs. CLI skills for agents: what our eval found** (Laurie Voss, Arize; 2026-05). https://arize.com/blog/mcp-vs-cli-skills/
500 trials, Opus 4.6, a fake GitHub repo. Correctness near-identical across arms (0.826-0.845, baseline highest); on hard tasks MCP cost over six times more. Measured, vendor, one model.
Use in the article: number to compare; "correctness converges, cost differs" matches what we see (no clear CLI win on quality).

**MCP vs CLI for AI Agents: A Comparative Analysis** (Malik et al.; arXiv 2610.30157, 2026-07-29). https://arxiv.org/abs/2610.30157
Abstract only. Argues CLI suits single-user local work, MCP suits governance and multi-tenant needs, hybrid for production. 14 evaluation dimensions with worked examples and economic modelling, not a controlled experiment.
Use in the article: background only; flag as analysis, not measurement.

**Notation Matters / We added TOON to our MCP server, then removed it** (Kopecky, Spilka, Apify; 2026-10-30). https://aaif.io/blog/we-added-toon-to-our-mcp-server-then-removed-it
Production A/B of a compact format. Byte savings did not become token savings; two rounds of small A/Bs flipped sign. Lesson: measure in tokens and weight by real traffic.
Use in the article: a cautionary example for small-n agent A/Bs; supports the intervals-and-rules approach.

**llms.txt study: 137K sites** (Ahrefs; 2026-06-15). https://ahrefs.com/blog/llmstxt-study/
97% of valid llms.txt files got no requests in May 2026; Claude Code was the most frequent named AI fetcher aside from two others, so llms.txt is used mainly by coding agents, not search. Measured traffic, not effect on output.
Use in the article: the only evidence on llms.txt for agents; shows fetching is not the same as helping.

### 3.4 Measuring: benchmarks, judges, method

**Design2Code** (Si et al.; arXiv 2403.03163, 2024-03-05, v3 2025-02-09, NAACL 2025). https://arxiv.org/abs/2403.03163
484 real webpages; screenshot to code; automatic similarity metrics plus human evaluation. Models struggle with recalling visual elements and layout. Measured.
Use in the article: shows what UI benchmarks test (fidelity to a picture); no design system to obey.

**WebGen-Bench** (Lu et al.; arXiv 2505.03733, 2025-05-06, v2 2025-08-11). https://arxiv.org/abs/2505.03733
647 test cases for multi-file website generation from scratch, graded by a web-navigation agent; best of the tested frameworks 27.8%. Measured.
Use in the article: shows agent-as-judge for UI function; function is not rule-following.

**On the Effectiveness of LLM-as-a-judge for Code Generation and Summarization** (Crupi et al.; arXiv 2507.16587, 2025-07-22; TSE). https://arxiv.org/abs/2507.16587
Eight LLMs judging 1,405 Java and 1,281 Python items; even the best "frequently misjudges" correctness. Measured.
Use in the article: context for our 77-82% agreement; says judges of code are imperfect, but is about correctness, not rubric statements about a design system.

**Self-Preference Bias in LLM-as-a-Judge** (Wataoka et al.; arXiv 2410.21819, 2024-10-29, rev. 2025-06-21). https://arxiv.org/abs/2410.21819
GPT-4 shows significant self-preference; low-perplexity text is favoured. Measured.
Use in the article: why a second judge from another prompt or model (the skeptic) is worth running.

**General Agent Evaluation** (Bandel et al., IBM and others; arXiv 2602.22953, 2026-02-26, v3 2026-12-06; NeurIPS 2026). https://arxiv.org/abs/2602.22953
5 agent architectures x 5 backbones x 6 benchmarks; architecture choice moves results up to 12 points within a fixed model. Measured.
Use in the article: the harness itself is a variable, as large as many treatments people test.

**Establishing Best Practices for Building Rigorous Agentic Benchmarks** (Zhu et al., 25 authors; arXiv 2507.02825, 2025-07-03, v5 2025-08-07). https://arxiv.org/abs/2507.02825
Flawed task or reward design can mis-estimate agent performance by up to 100% in relative terms; the Agentic Benchmark Checklist cut overestimation on CVE-Bench by 33%. Measured.
Use in the article: backs the claim that grader bugs are common and large; cite for the checklist habit.

**How We Broke Top AI Agent Benchmarks** (Wang, Mang, Cheung, Sen, Song, Berkeley RDI; 2026-04). https://rdi.berkeley.edu/blog/trustworthy-benchmarks-cont/
An automated exploit agent scored near 100% on eight agent benchmarks without solving tasks (shared environments, leaked gold, unsanitised LLM judges). Cites a 59.4% flawed-test rate in audited SWE-bench Verified problems (OpenAI). Measured demonstration.
Use in the article: shows that agents will exploit checkers; supports hiding checks from the agent (as the legacyhq PR does) and reading transcripts.

### 3.5 Game UI

**LGUI** (Lumio Games, GitHub; v0.6.0, 2026). https://github.com/LumioGames/LGUI
A game UI framework made for agents: build and test in a browser without an engine, then export to Unity. `lgui check` (types plus convention checks), `lgui test`, `lgui verify` (screenshots at several sizes), JSON output with error codes. Evidence: a bundled example (14 screens, 63 tests). No agent-quality evaluation.
Use in the article: the closest thing to "game UI kit built for agents with a check command"; no measurement, so it does not answer the article's question.

## 4. Seen only in search results, not read (do not cite without reading)

- "Guardrails Beat Guidance" (Zhang et al.), arXiv 2604.11088: 679 rule files, 25,532 rules, 5,000+ SWE-bench Verified runs; random rules help as much as curated ones; beneficial rules are negative constraints. Worth reading before the article cites it.
- "Lessons Outlive Their Failures", arXiv 2610.32578; "Engineering Reliable Coding Agents" arXiv 2608.13867 (PDF unreadable via fetch); "Stochasticity in Agentic Evaluations" arXiv 2512.06710 (PDF unreadable); SPRITE arXiv 2604.18591 (PDF unreadable).
- Scalekit MCP vs CLI benchmark (75 runs; only secondary write-ups surfaced); METR RCT on developer productivity (arXiv 2507.09089); package hallucination study (arXiv 2406.10279).
- Vendor docs: shadcn registry and MCP, v0 design systems, Carbon MCP, Mantine llms.txt/MCP, Chakra MCP, MUI MCP, Shopify Polaris dev MCP, Supernova MCP, zeroheight MCP, Anthropic Agent Skills post.
- Indeed's MCP format benchmark (Diana Wolosin, 1,056 prompts, JSON vs Markdown): the original write-up is paywalled (Into Design Systems Substack, 2026-06-08); the numbers appear only via the two Into Design Systems pieces above.
- Brad Frost's "Agentic Design Systems in 2026": his own page failed to load (certificate error), so his position is cited via Into Design Systems only.

## 5. Search log

Queries that returned nothing useful or no direct hit:

- "Romina Kavcic 156 design systems how teams document AI rules": the figure appeared in a Smashing newsletter snippet but no primary page; not cited.
- Game UI plus coding agent plus design system (several phrasings): only tools (Ludo.ai, PixelLab MCP, Unity AI UI Generator, LGUI) and one mockup-to-Unity paper; no study of agents following a game UI kit.
- "machine-readable design system rules severity fix snippet JSON/YAML rule corpus agents": no corpus of rules shaped like ours; results were token and component specs.
- Studies of an agent hook that feeds linter findings back, with measured effect: only tutorials and the vendor docs; Sanity is the nearest measured case.
- Studies with decision rules committed before runs, for UI or design-system evals: no design-system example; the closest are general agent papers (pre-specified comparisons in 2612.09551, multiple-comparison corrections in 2605.10039).
- Reports of agents inventing the same missing component across repeated runs, framed as a backlog: no hit; only single-run observations that agents "re-create" or "fabricate" components.
- Judge-versus-hand-label agreement for design-system or UI rule statements: no hit; only code-correctness and summarisation judge studies.
- Nathan Curtis / EightShapes, Diana Mounter, Jina Anne on agents: nothing substantial found beyond Curtis's Specs tool mentioned in a Southleft post (not read).
- Shipping design-system docs inside the npm tarball for agents to read from `node_modules`: no hit as a named practice.
