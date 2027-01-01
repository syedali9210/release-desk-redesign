# Design process

This is a summary I put together with Claude after the work, organized by topic. It is not a transcript. The original chat export is included with my submission, and the quotes below are copied from it.

## 1. The user

A reviewer: a product lead, manager or senior designer. They need to see what is waiting for a decision, understand the change, then approve it or ask for changes.

## 2. Research

I studied Linear, GitHub, Notion and Plane, partly outside this chat. Reviewers already use tools like these, and familiar patterns mean less guesswork.

- **Linear:** compact lists, status groups, light tints on group headers.
- **GitHub pull requests:** the proposal, comments and decision in one thread.

## 3. The issues that mattered most to me

**Release list**

1. Too many boxes, and purple everywhere.
2. Too much information at the start, with no progressive disclosure.
3. Only the title was clickable, which is tiring when you open releases one after another.
4. No grouping by status, so people had to guess what needed action first.

**Release page**

1. Too many boxed sections and no visual hierarchy.
2. Everything competed for attention.
3. No clear guidance on what to do next.
4. No undo after approving by mistake.

## 4. Design decisions

| Decision | Reason |
| --- | --- |
| Group by status, then sort by priority | Status shows what needs a decision. Priority shows which one to do first |
| Put category before the title | People place an update by its product area first, then picture what it does |
| Show owners as initials | Quick to recognize, and it takes little space |
| Move the description to the release page | Details appear once the reviewer picks a release |
| Use a GitHub-style thread | Reviewers already know how to read it |
| Keep color mostly on icons | Color should point to status or priority, not decorate |

## 5. How the design developed

Times are in IST. The first row is from December 31, 2026, and the rest are from January 1, 2027.

| Time | What I asked for | What changed |
| --- | --- | --- |
| 5:48 PM | "tell me how to fix it according to the UX and redesign this" | Claude made the first redesign from the brief. It already had status groups, clickable rows, filters with counts, undo and a link to the next release |
| 7:20 AM | "make the list sorted from priority based" | I moved to a Linear-style list grouped by priority, with category, title, status, initials and date |
| 7:28 AM | "i meant this" | I brought back the large header from the first redesign |
| 8:44 AM | "can we make this like git" | The release page became a thread: description, mockup, feedback and review |
| 8:46 AM | "make the details section go to right" | The details moved to a column on the right |
| 9:21 AM | "out of this bounding box" | The page lost its outer box, and the title and description got larger |
| 9:24 AM | "make this in white theme only" | White theme, color codes and one spacing scale. I also asked whether priority or status was better for grouping, and Claude recommended status |
| 9:41 AM | "implement the status vs priority thing" | Status groups came back, with priority on each row and color on the icons only |
| 9:45 AM | "be same as linear has" | Group headers got a light status tint. I also questioned using a dropdown, and kept the visible filters |
| 2:47 PM | "corner radius, hierarchy, spacing, dead spaces, fonts" | A UX scan led to a narrower page, a clear set of corner sizes, fewer font weights and simpler comment cards |

## 6. Who did what

- **Me:** chose the references, decided what each row shows and in what order, chose the thread layout and details column, asked for the visual changes, and reviewed each version.
- **Claude:** wrote the code, did the first audit and redesign, recommended status groups, measured the layouts and ran the checks.

## 7. What I'd do next

Test it with real reviewers, starting with one question: can they find the release that needs them first without help?
