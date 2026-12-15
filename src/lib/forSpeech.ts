// Text as it should be spoken. Voices read "Nenya" as "nen-eye-uh"; the owner's pronunciation guide says NEN-ya (2026-12-15).
// Only the spoken copy is changed, never what is shown. Voices have no shared pronunciation setting, so the name is respelled.
const SPOKEN_NAME = 'Nen-yah';

export const forSpeech = (text: string): string => text.replace(/(?<![\p{L}\p{N}])nenya(?![\p{L}\p{N}])/giu, SPOKEN_NAME);
