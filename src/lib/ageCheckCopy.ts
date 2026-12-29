// The words on the coach's adult-check screen (src/coach/AgeGate.tsx), kept here so one test can hold them to what the check really does (docs/age-check.md).
export const AGE_CHECK_TITLE = 'A quick adult check before the coach';
export const AGE_CHECK_WHY = 'The conversational coach is for adults, 18 and older. To use it you show that you are an adult through k-ID, a service that checks ages for us. The writing helper, the breathing tool and the rest of Nenya need no check.';
export const AGE_CHECK_HOW = 'k-ID will ask for your email and send you a link. On k-ID’s page you choose how to show your age: a selfie, a photo ID, or an age key (a digital proof of age). Your email, face, ID and birth date go to k-ID, not to Nenya.';
export const AGE_CHECK_WHAT_WE_GET = 'Nenya’s server asks k-ID one thing: is this person an adult? It reads the answer, does not keep your email, photo, ID or birth date, and then sets one small cookie in your browser. The cookie says only “adult check passed.” It holds no name or email, is sent only to Nenya’s own coach, and expires in 30 days.';
export const AGE_CHECK_COOKIES = 'Starting the check also loads k-ID’s own code, which on the live site includes Google’s reCAPTCHA (a bot check that sets its own cookie). Nothing from k-ID or Google loads until you press the button below.';
export const AGE_CHECK_START = 'Start the adult check';
export const AGE_CHECK_OTHER = 'You can skip this and use the writing helper or the breathing tool instead.';
export const AGE_CHECK_PROHIBITED = 'k-ID says you are under the age for the coach. The writing helper and the breathing tool are still open to you.';
export const AGE_CHECK_FAILED = 'k-ID could not confirm that you are an adult, so the coach stays closed. You can try again, or use the writing helper or the breathing tool.';
export const AGE_CHECK_WAITING = 'Waiting for you to finish on k-ID’s page. Check your email for the link. This page continues by itself once k-ID confirms.';
export const AGE_CHECK_ERROR = 'Something went wrong reaching k-ID. Nothing was kept. You can try again in a moment.';
export const AGE_CHECK_NOT_SET_UP = 'The adult check is not set up on this copy of the site, so the coach stays closed here.';
export const KID_PRIVACY_URL = 'https://k-id.com/privacy-policy';
