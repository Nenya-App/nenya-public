# Scope: a one-page "where I was" record, and report downloads around the coach

Status: scoping only, nothing built. Written 2026-11-28 from the owner's direction. Waiting for approval.

## Why
Someone about to start a therapy session, or anyone who does not know where to begin, gets help naming what they are feeling and leaves with a dated page of their own: "At this time, this is where I was." They can bring it to someone, or keep their saved pages as a diary. The report must be downloadable before the coach conversation and at the end of it.

## Approaches
| Approach | Trade-off |
|---|---|
| **One dated page per visit, downloaded (chosen)** | Nothing stored or sent; the person's saved files are the diary. No combined view over time. |
| Entries kept on the device | A history and one combined PDF; more to build and explain, and lost if the browser is cleared. |
| Report buttons only | Smallest; leaves out the one-page record. |

## The page
```text
WHERE I WAS
November 28, 2026, 6:40 pm

What I'm feeling:   stretched thin, uneasy
What I need:        rest, some clarity
In my words:        ...
What I want to bring:
  ...

Made on my own device with Nenya (nenya.biz). Not a diagnosis.
In a crisis in the US or Canada, call or text 988.
```
- Date and time filled in, from the device, and editable.
- Feelings and needs: picked from the site's list (with its credit) or typed. Every field is optional; empty ones are left off the page.
- A preview shows the exact page. **Download PDF**, **Download text**, **Clear**.
- Nothing is saved or sent. It is gone when the tab closes. No new counts.

## Where it appears
| Screen | One-page record | Sensory report (PDF and text) |
|---|---|---|
| Coach opening screen | yes | yes, if a report was made in this visit |
| End of the chat | yes | yes, if a report was made in this visit |
| Report review screen | yes | already there |

- At the end of a chat, the feelings and needs the person named in their own messages are filled in (worked out in the browser, as the running list already does), and can be changed or removed. The conversation itself is not copied in.
- If the person asked for the coach's summary, they can tick to include it, labelled as written by an AI.
- The report buttons use one shared function, moved out of the review screen, so both places make the same file.

## Safety
- The words typed on the page are checked in the browser with the site's crisis check. If it flags, the same resources notice appears beside the form. Nothing is sent, and the download still works.
- After a safety stop in the chat, the resources stay first; the downloads sit below them, with nothing filled in.

## What it is not
- Not a DBT or CBT tool, not therapy, not a diagnosis. Described as a page to keep or to bring to someone, such as a therapist.
- No ratings, scores or charts (the ICARUS assessment is paused for want of validated instruments), no streaks, no reminders.

## Left to the build
Component names, layout, the PDF layout (reusing the report's PDF code), tests for the page's text and files, that nothing is stored or sent, keyboard and screen-reader labels (aim: WCAG 2.2 AAA).

## Check before release
- The About pages, answers and public facts page describe it. The Terms need no new data wording as designed (nothing kept or sent), but read Section 21 with it.
- Try the PDF and the screens on a phone.
