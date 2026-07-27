# HADC Procedural Wiki

![HADC Procedural Wiki banner showing ledger lines progressing through complete, executing, and pending states](assets/images/hadc-procedural-wiki-banner.png)

Final static skeleton for the **Human-Agent Design and Conformance (HADC)** procedural wiki.

`hadc-procedural-wiki` is a static HADC wiki and deterministic playback simulator. It presents the HADC Standard as a linked documentation site and lets the same material switch into an aligned procedural Master Design Package view.

The project is built to teach one core idea clearly:

> Generated output is not completion.

Work must remain traceable to approved source truth, routed by the correct controls, checked against evidence rules, reviewed at required human/product gates, repaired when needed, and recorded through conformance receipts.

## What it is

`hadc-procedural-wiki` is a static website. It renders the HADC Standard as a linked wiki and lets the same documentation switch into an aligned procedural Master Design Package view.

Separate documents such as **SRS**, **PRD**, **HSG/PBG**, **PCS**, and **ACP** remain separate, but matching sections line up visually and procedurally. Playback walks those aligned sections, highlights the active section, auto-centers it, pauses at human gates, records **HTR/RCR/ACP** receipts, and exports the ACP package client-side.

The site includes:

- A readable wiki version of the HADC Standard.
- Concept pages for HADC documents, controls, gates, receipts, records, and supporting ideas.
- A source-truth view centered on the SRS spine.
- An execution/instruction view centered on PIS slices.
- A receipt/conformance view showing ACP, COP, ALR, EPR, HTR, RCR, STS, ACR, and WR relationships.
- A deterministic playback demo that shows routing, evidence, gate stops, repair behavior, and receipt creation.

This project is a teaching and reference artifact. It is not a backend application, production validator, AI runtime, database system, or formal compliance engine.

## Core model

HADC keeps source truth, execution, and receipts separate.

| Layer | Meaning |
|---|---|
| **MDP — Master Design Package** | Approved source-truth package that binds intent, requirements, evidence rules, gates, and acceptance terms. |
| **PRD — Product Requirements Document** | Product-facing statement of user need, value, scope, and acceptance intent. |
| **SRS — System Requirements Specification** | Continuous source-truth spine that defines what real work exists and what the system must do. |
| **PIS — Procedural Instruction Slice** | Execution/instruction spine. Packages bounded instruction slices that act against approved source truth. |
| **PCS — Procedural Control Sections** | Source-truth protection and reconstruction method. PCS is not routing logic. |
| **PCR — Procedural Control Router** | Routes, blocks, repairs, gates, and authorizes state movement. |
| **EVS — Evidence Validation Specification** | Defines proof obligations. |
| **EPR — Evidence Proof Record** | Records proof collected against EVS obligations. |
| **HSG — Human Stop Gate** | Human decision gate where human judgment is required. |
| **PBG — Product Breakout Gate** | Product-readiness/product-review gate where product judgment is required. |
| **HTR — Human Test Record** | Records human or product gate decisions. |
| **COP — Conformance Operating Plan** | Conformance expectations and acceptance/reporting logic. |
| **ALR — Agentic Ledger Record** | Records what happened during execution. |
| **ACP — Agentic Conformance Package** | Packages COP + ALR and linked evidence, gate, repair, state, and waiver records. |
| **RCR — Repair Control Record** | Records failed, blocked, incomplete, or drifted work that requires repair. |
| **STS — State Transition Status** | Records state and authorized state movement. |
| **ACR — Acceptance Check Record** | Records acceptance status against source truth, PCR, EVS/EPR, gates, RCR, and STS. |
| **WR — Waiver Record** | Records approved exceptions when a normal requirement cannot be met safely. |
| **CMA — Common Mark Address** | Addressability only. CMA does not execute, route, or validate work. |

## Corrected teaching example

The demo uses the corrected HADC model:

- `SRS-1.1` through `SRS-1.5` form the continuous source-truth spine.
- `PIS-WIKI-001` through `PIS-PBG-005` form the execution/instruction spine.
- `HSG-1.4` demonstrates a Human Stop Gate.
- `PBG-1.5` demonstrates a Product Breakout Gate.
- HSG and PBG can occur together in real projects, but this teaching example separates them.
- ALR/ACP receipt containers remain receipt records, not active source-truth rows.
- CMA, iDIY, Echo Lite, and AEL are supporting/receipt concepts, not normal active playback rows.

## Runtime

No Python is required for the website runtime.

The deployed site is static:

```text
index.html
wiki/
assets/
data/
src/
styles.css
```

The site does **not** require:

- Python runtime
- backend server
- database
- user accounts
- cloud sync
- real AI calls
- real iDIY interpreter
- real Echo Lite generator
- real Markdown parser
- formal HADC validator

## Run locally

Any static file server works.

Using Node:

```bash
npx serve . -l 5173
```

Then open:

```text
http://localhost:5173/
```

or:

```text
http://localhost:5173/wiki/hadc-standard.html
```

Using Python only as a simple local file server:

```bash
python3 -m http.server 5173
```

or on Windows:

```powershell
py -3 -m http.server 5173
```

Then open:

```text
http://localhost:5173/wiki/hadc-standard.html
```

## Test

Run:

```bash
npm test
```

Tests use Node's built-in test runner and have no package dependencies.

The tests check:

- wiki page existence
- internal links and anchors
- acronym expansion clarity
- SRS/PIS spine wording
- HSG/PBG separation
- playback behavior
- evidence and receipt relationships
- acceptance-equation wording
- ACP = COP + ALR behavior
- FAIL-to-RCR repair behavior
- absence of deprecated terms such as `followed_applicable_PCS`, `CONDITIONAL_FAIL`, and `PARTIAL_FAIL`

## GitHub Pages

This skeleton is GitHub Pages compatible.

Recommended GitHub Pages settings:

```text
Source: Deploy from a branch
Branch: main
Folder: / root
```

After deployment, the site should be available at:

```text
https://<github-username>.github.io/hadc-procedural-wiki/
```

Main pages to check after deployment:

```text
/
 /wiki/hadc-standard.html
 /wiki/simple-example.html
 /wiki/website-test-case.html
 /wiki/pis.html
 /wiki/acp.html
```

## Repository structure

```text
assets/      Static assets
data/        Source/reference data used by the static site
src/         Browser-side JavaScript for routing, playback, receipts, and page rendering
tests/       Node test suite
wiki/        Static wiki pages
index.html  Site entry point
styles.css  Site styles
package.json
README.md
```

## Development notes

This project is intentionally small and static.

The goal is to keep the model inspectable:

- source-truth documents stay separate from execution instructions;
- execution instructions stay separate from routing logic;
- evidence records stay separate from evidence rules;
- human/product gate definitions stay separate from gate decisions;
- conformance receipts record what happened without rewriting approved intent.

Future production tooling could add validators, schemas, runtimes, or agent integrations, but this repository is the static MVP and reference demonstration.

## License

This repository uses a split license model.

### Software code

Software code is licensed under the **Apache License 2.0**.

This includes, unless otherwise stated:

- `src/`
- `tests/`
- future scripts, validators, command-line tools, editor plugins, or integration code

SPDX identifier:

```text
Apache-2.0
```

### Documentation and non-code materials

Documentation, standards drafts, examples, templates, explanatory material, and framework text are licensed under **Creative Commons Attribution 4.0 International**.

This includes, unless otherwise stated:

- `wiki/`
- `data/`
- standards text
- examples
- public-facing explanatory material

SPDX identifier:

```text
CC-BY-4.0
```

Recommended license files:

```text
LICENSE.md
LICENSES/Apache-2.0.txt
LICENSES/CC-BY-4.0.txt
```

Project names, logos, branding, and trademarks are not granted as trademarks by these licenses.

Nothing in this repository is legal advice, compliance advice, academic certification, citation verification, or a substitute for qualified professional review.

## Status

This is a static MVP and reference implementation for the HADC Procedural Wiki.

It is built to make the model understandable, inspectable, and testable before any future production tooling, validator, runtime, or automation layer is added.