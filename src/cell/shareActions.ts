// What the cell page does when a person asks to share the conversation, or answers that request (src/cell/CellPage.tsx).
// Kept apart from the page so that the outcomes, and the messages shown when something fails, can be tested without a browser (tests/cell-share.test.mts).
import type { CellClient, ShareState } from '../lib/cellClient.ts';

const ANSWER_FAILED = 'Your answer could not be sent. Nothing was shared.';

export interface ShareUi {
  setShare: (s: ShareState) => void;
  setError: (message: string) => void;
}

/** The error banner once a poll has shown the request. A yes can arrive although its reply was lost: once the mailbox shows it did, the words saying it could not be sent
 *  and nothing was shared are taken down. */
export const errorAfterPoll = (error: string, seen: ShareState): string =>
  error === ANSWER_FAILED && !seen.mine && (seen.state === 'agreed' || seen.state === 'used' || seen.state === 'failed') ? '' : error;

export async function askForShare(client: Pick<CellClient, 'askToShare'>, ui: ShareUi): Promise<void> {
  try {
    const req = await client.askToShare();
    ui.setShare({ req, mine: true, state: 'pending' });
  } catch (e) {
    ui.setError(e instanceof Error && e.message === 'pending' ? 'A request is already open.' : 'The request could not be sent. Nothing was shared.');
  }
}

export async function giveShareAnswer(client: Pick<CellClient, 'answerShare'>, share: ShareState, agree: boolean, ui: ShareUi): Promise<void> {
  try {
    await client.answerShare(share.req, agree);
    ui.setShare({ ...share, state: agree ? 'agreed' : 'declined' });
  } catch {
    ui.setError(ANSWER_FAILED);
  }
}
