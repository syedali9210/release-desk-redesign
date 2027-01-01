# Release Desk redesign

Release Desk helps a product team review releases before they ship. This is my redesign of the [Neander design engineering starter](https://github.com/neanderhq/neander-design-engineering-assignment). It uses React, TypeScript and Vite with the original sample data.

## Screenshots

**Release list**

![Release list on desktop, grouped by status](docs/screenshots/list-desktop.png)

**Release page**

![Release page on desktop, with the review thread and details](docs/screenshots/release-desktop.png)

**Mobile**

<img src="docs/screenshots/list-mobile.png" alt="Release list on mobile" width="300"> <img src="docs/screenshots/release-mobile.png" alt="Release page on mobile" width="300">

## Who it's for

The main user is a reviewer: a product lead, manager or senior designer. They need to see what is waiting for a decision, understand the change, then approve it or ask for changes.

## Problems I spotted

**Release list**

- **Too many boxes, and purple everywhere.** Borders and color were on almost everything, so neither helped show what mattered.
- **Too much information at the start.** Each release showed its description, owner, area, date and two badges before the reviewer had chosen one.
- **Only the title was clickable.** Opening one release after another meant aiming at a small piece of text each time.
- **No grouping by status.** Releases that needed a decision were mixed in with drafts and approved ones, so reviewers had to work out what was urgent.

**Release page**

- **Boxed sections with no hierarchy.** The context, mockup, review form and comments all had the same weight and competed for attention.
- **No clear next step.** Nothing guided the reviewer from reading, to deciding, to the next release.
- **No undo.** Approving by mistake left no direct way back.

## Research and references

I looked at Linear, GitHub, Notion and Plane. People who review product work already use tools like these, and a familiar pattern means less guesswork.

- **Linear** shaped the list: compact rows, status groups and a light status tint on each group header.
- **GitHub pull requests** shaped the release page: a proposal, then feedback, then a review decision, in one thread.

## What I changed and why

**Release list**

| Change | Why |
| --- | --- |
| Grouped by status, then sorted by priority and review date | I tried grouping by priority first, but it split up the releases that needed a decision. Status answers "what needs me?" and priority answers "which one first?" |
| Category comes first in each row, then the title | People place an update by its product area first, then picture what it does |
| Description moved to the release page | Details appear once the reviewer picks a release |
| The whole row is clickable | A bigger target makes it quicker to open releases one after another |
| Owner shown as initials in a circle | Easy to recognize and takes little space. The full name appears on hover and keyboard focus |
| Visible filters with counts instead of a dropdown | There are only five options, and the counts are useful at a glance |
| One summary sentence instead of four count boxes | It says how many releases are waiting and when the first review is due |

**Release page**

| Change | Why |
| --- | --- |
| One thread: proposal, mockup, feedback, your review | It follows the order a reviewer thinks in |
| Title and description outside any box | They lead the page, so they should look like it |
| Details in a column on the right | They support the decision without interrupting the reading |
| Approve and Request changes sit beside each other under one comment field | Both choices are visible, with Approve as the main action |
| "Review this release" button | The review box is low on the page, so pending releases get a shortcut to it |
| Undo, and a link to the next release | Mistakes are easy to fix, and the reviewer keeps moving |

**Visual system**

- White and neutral, so color mostly means status or priority. Each status also has its own icon shape, so it never depends on color alone.
- One font (Inter), three weights, and one spacing scale from 4 to 48px.
- Corners get rounder as surfaces get bigger: 6px details, 12px fields, 16px cards. Buttons, filters and tags are fully rounded.
- A 960px column, to close the empty space inside wide rows.

## How I used AI

I used Claude Code. Claude did a first audit and redesign from the brief, which introduced clickable rows, filters with counts, undo and the link to the next release. From there, I chose the references, decided what each row shows, moved the release page to a GitHub-style thread, and reviewed and changed each version.

Claude wrote the code and ran the checks. It also recommended status groups when I asked it to compare them with priority groups, and I chose them. I used a Claude skill that compares screens before and after a change to check empty space, corners and hierarchy.

[Design process](docs/design-process.md) shows how the design developed. My chat history is included with the submission.

## Checks

I checked the main flows at phone and desktop sizes: search, filter, empty results, missing comment, request changes, undo, approve, next release and reset. An axe accessibility scan found no issues on the pages and states tested, and the production build passes.

## Unfinished

- I haven't tested it with real reviewers.
- "Undo decision" shows right after you decide. Later, you change a decision by reviewing again.
- Decisions are saved only in the current browser.

## Run it locally

You need Node.js 22.12 or newer. From the project folder:

```sh
npm ci
npm run dev
```

Open the address Vite prints. For a production build, run `npm run build`, then `npm run preview`. The built app is in `dist/` and works on any static host.

## Outside help and references

- Starter code and sample data: Neander
- Interface patterns: Linear, GitHub, Notion and Plane
- Corner and card styling: adapted from everygen.ai, which I studied for an earlier concept project. No fonts, images or code were copied.
- Font: [Inter](https://rsms.me/inter/), through Fontsource
