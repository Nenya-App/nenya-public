// The informal fallacies, as one-sentence descriptions for Stretch's selection by meaning (docs/coach-stretch-scope.md, docs/small-model-detection-scope.md).
// Owner's decision, 2026-12-07: use Wikipedia's definitions, cited, for ALL the informal fallacies on its "List of fallacies"; rough paraphrase is fine.
// Each description is a rough paraphrase of the list's own definition, put the way the other topics are ("The person ..."), so the embedder compares a message
// with what a person doing it would say. Two entries the list names without a definition take theirs from the article each links to.
// Cited by archive.org copy only (the project's citation rule). Adapted from Wikipedia text under CC BY-SA 4.0: this file, and anything made from it, keeps the
// attribution and the same license. Not yet in the selector's TOPICS (src/lib/moduleDescriptions.ts): each topic there needs eight invented matching and four
// non-matching messages in the evaluation set first. The paraphrased definitions in full are in the owner's private notes, not here.
// Left out on purpose: "Correlative-based fallacies" (a heading with no definition of its own; its one entry, suppressed correlative, is here), and the second
// listings of "argument from incredulity" and "moralistic fallacy" (the list gives each twice).
import type { Topic } from './semanticSelect.ts';

export const FALLACY_SOURCES = {
  list: 'https://web.archive.org/web/20261202172720/https://en.wikipedia.org/wiki/List_of_fallacies',
  correlation: 'https://web.archive.org/web/20261203181050/https://en.wikipedia.org/wiki/Correlation_does_not_imply_causation',
} as const;

export const FALLACY_LICENSE = 'Adapted from Wikipedia ("List of fallacies"; "Correlation does not imply causation"), CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/).';

export type FallacySection = 'informal' | 'improper-premise' | 'faulty-generalization' | 'questionable-cause' | 'statistical' | 'relevance' | 'red-herring';

export interface Fallacy extends Topic {
  kind: 'fallacy';
  /** The name the list uses. */
  name: string;
  /** The heading it sits under on the list. */
  section: FallacySection;
  /** The archive.org copy the definition comes from. */
  source: string;
}

const L = FALLACY_SOURCES.list;
const f = (id: string, name: string, section: FallacySection, description: string, source: string = L): Fallacy => ({ id: `fallacy-${id}`, kind: 'fallacy', name, section, description, source });

export const FALLACIES: Fallacy[] = [
  // Informal fallacies (the list's general heading)
  f('incredulity', 'Argument from incredulity', 'informal', "The person decides something is false because they can't imagine it being true, or true because they can't see how it could be false."),
  f('moderation', 'Argument to moderation', 'informal', 'The person assumes the middle ground between two positions must be the right answer.'),
  f('continuum', 'Continuum fallacy', 'informal', "The person rejects a claim because it can't be pinned down precisely or a clear line can't be drawn."),
  f('suppressed-correlative', 'Suppressed correlative', 'informal', 'The person redefines one side of a pair so the other option becomes impossible, like not fat because thinner than someone.'),
  f('divine', 'Divine fallacy', 'informal', 'The person says something is so amazing it must come from a god, aliens or some paranormal power.'),
  f('doorman', 'Doorman fallacy', 'informal', 'The person reduces a role to its most visible task and judges its worth or need on that alone.'),
  f('double-counting', 'Double counting', 'informal', 'The person counts the same event more than once when weighing up how likely things are.'),
  f('ecological', 'Ecological fallacy', 'informal', "The person draws conclusions about one individual from statistics about the group they belong to."),
  f('equivocation', 'Equivocation', 'informal', 'The person uses a word with more than one meaning without saying which meaning they intend.'),
  f('ambiguous-middle', 'Ambiguous middle term', 'informal', 'The person links two ideas through a word that means one thing in one place and another thing in the other.'),
  f('definitional-retreat', 'Definitional retreat', 'informal', 'The person changes what a word means once someone objects, so different evidence would be needed to answer them.'),
  f('motte-and-bailey', 'Motte-and-bailey fallacy', 'informal', 'The person makes a bold claim, then retreats to a modest, easy one when challenged, as if they were the same.'),
  f('accent', 'Fallacy of accent', 'informal', 'The person changes what a statement means by which word they stress in it.'),
  f('persuasive-definition', 'Persuasive definition', 'informal', "The person claims to use a word's true or usual meaning while actually using an unusual or bent one."),
  f('etymological', 'Etymological fallacy', 'informal', 'The person assumes a word still means what it originally or historically meant.'),
  f('composition', 'Fallacy of composition', 'informal', 'The person assumes that what is true of a part must be true of the whole.'),
  f('division', 'Fallacy of division', 'informal', 'The person assumes that what is true of a whole must be true of each of its parts.'),
  f('false-attribution', 'False attribution', 'informal', 'The person backs a point with an irrelevant, unqualified, unnamed, biased or made-up source.'),
  f('quoting-out-of-context', 'Quoting out of context', 'informal', "The person lifts someone's words out of their setting in a way that changes what was meant."),
  f('false-authority', 'False authority', 'informal', 'The person relies on an expert of doubtful standing, or on a single opinion, to settle a question.'),
  f('false-dilemma', 'False dilemma', 'informal', 'The person presents two options as the only possible ones when there are really more.'),
  f('false-equivalence', 'False equivalence', 'informal', 'The person treats two things as basically equal when they are not.'),
  f('feedback', 'Feedback fallacy', 'informal', 'The person treats an evaluation as objective without checking whether whoever gave it was neutral.'),
  f('goomba', 'Goomba fallacy', 'informal', 'The person treats separate opinions from different members of a group as if the whole group held them all, often calling them hypocrites.'),
  f('historians', "Historian's fallacy", 'informal', 'The person judges a past decision as if the people making it knew what is known now.'),
  f('historical', 'Historical fallacy', 'informal', 'The person believes a result came about only because of a certain process that may have had nothing to do with it.'),
  f('baconian', 'Baconian fallacy', 'informal', 'The person expects scattered pieces of evidence to add up to the whole truth about the past.'),
  f('homunculus', 'Homunculus fallacy', 'informal', 'The person explains something by a middle-man that only repeats the question, like a little thinker inside the head.'),
  f('inflation-of-conflict', 'Inflation of conflict', 'informal', 'The person says that because experts disagree, nothing can be known or the whole field is suspect.'),
  f('if-by-whiskey', 'If-by-whiskey', 'informal', 'The person backs both sides of an issue at once, using vague and emotionally loaded words.'),
  f('incomplete-comparison', 'Incomplete comparison', 'informal', 'The person makes a comparison without giving enough information to know what it is compared with.'),
  f('intentionality', 'Intentionality fallacy', 'informal', 'The person insists something can only mean what its maker intended, however others understand it.'),
  f('kettle-logic', 'Kettle logic', 'informal', 'The person defends a position with several arguments that contradict each other.'),
  f('ludic', 'Ludic fallacy', 'informal', 'The person treats real life like a game with known odds and forgets the unknowns that can change everything.'),
  f('lump-of-labour', 'Lump of labour fallacy', 'informal', 'The person assumes there is a fixed amount of work to go around, so jobs can only be shared out.'),
  f('mcnamara', 'McNamara fallacy', 'informal', 'The person counts only what can be measured and dismisses qualities, traits and relationships that cannot.'),
  f('mind-projection', 'Mind projection fallacy', 'informal', 'The person treats their own perception of something as if it were a fixed property of the thing itself.'),
  f('moralistic', 'Moralistic fallacy', 'informal', 'The person decides what is true from what ought to be true.'),
  f('moving-the-goalposts', 'Moving the goalposts', 'informal', 'The person dismisses the evidence they asked for once it is given, and demands something different or more.'),
  f('nirvana', 'Nirvana fallacy', 'informal', "The person rejects a solution because it isn't perfect."),
  f('package-deal', 'Package deal', 'informal', 'The person lumps very different ideas together as if they were basically the same thing.'),
  f('proof-by-assertion', 'Proof by assertion', 'informal', 'The person keeps restating a claim no matter what contradicts it.'),
  f('prosecutors', "Prosecutor's fallacy", 'informal', 'The person takes a low chance of any one false match to mean a false match is unlikely to turn up at all.'),
  f('proving-too-much', 'Proving too much', 'informal', 'The person argues in a way that, followed through, would prove something far too broad to be true.'),
  f('psychologists', "Psychologist's fallacy", 'informal', "The person assumes their own reading of someone's behaviour is the objective one."),
  f('referential', 'Referential fallacy', 'informal', 'The person assumes every word must point to a real thing and takes its meaning from that thing.'),
  f('reification', 'Reification', 'informal', 'The person treats an abstract idea as if it were a real thing that can act or choose.'),
  f('retrospective-determinism', 'Retrospective determinism', 'informal', 'The person believes that because something happened, the circumstances around it made it inevitable.'),
  f('slippery-slope', 'Slippery slope', 'informal', 'The person says a small first step will surely lead, step by step, to disaster, so it must not be taken.'),
  f('special-pleading', 'Special pleading', 'informal', 'The person claims an exception to a rule for themselves or their case without justifying it.'),
  // Improper premise
  f('begging-the-question', 'Begging the question', 'improper-premise', 'The person uses the conclusion they are arguing for as one of the reasons for it.'),
  f('circular-reasoning', 'Circular reasoning', 'improper-premise', 'The person starts from the very thing they are trying to prove, such as a text being true because it says so.'),
  f('loaded-label', 'Loaded label', 'improper-premise', "The person lets a word's connotations carry the argument instead of showing that the point holds."),
  f('many-questions', 'Fallacy of many questions', 'improper-premise', 'The person asks a question that assumes something not agreed, so any direct answer concedes it.'),
  // Faulty generalizations
  f('accident', 'Accident', 'faulty-generalization', 'The person applies a general rule to a case that is plainly an exception to it.'),
  f('no-true-scotsman', 'No true Scotsman', 'faulty-generalization', "The person saves a generalization by deciding the counterexample doesn't really count as one of the group."),
  f('cherry-picking', 'Cherry picking', 'faulty-generalization', 'The person points only to the cases that support their view and ignores the ones that do not.'),
  f('nut-picking', 'Nut-picking', 'faulty-generalization', 'The person holds up the most extreme members of a group as if they stood for all of it.'),
  f('survivorship-bias', 'Survivorship bias', 'faulty-generalization', 'The person points to the few who succeeded and ignores the many who tried the same thing and failed.'),
  f('false-analogy', 'False analogy', 'faulty-generalization', "The person argues from a comparison that doesn't really fit."),
  f('hasty-generalization', 'Hasty generalization', 'faulty-generalization', 'The person draws a broad conclusion from a few cases or a skewed sample.'),
  f('anecdotal', 'Anecdotal fallacy', 'faulty-generalization', 'The person offers a single personal story as proof, with nothing else behind it.'),
  f('inductive', 'Inductive fallacy', 'faulty-generalization', 'The person draws a firm conclusion from reasons that only weakly support it.'),
  f('overwhelming-exception', 'Overwhelming exception', 'faulty-generalization', 'The person makes a sweeping claim, then hedges it with so many exceptions that little of it is left.'),
  f('exhaustive-effort', 'Fallacy of exhaustive effort', 'faulty-generalization', "The person assumes that if the ideal can't be fully reached, meeting as many of its conditions as possible must be next best."),
  f('thought-terminating-cliche', 'Thought-terminating cliché', 'faulty-generalization', 'The person ends a discussion with a familiar stock phrase, like "it is what it is", in place of a point.'),
  // Questionable cause
  f('cum-hoc', 'Cum hoc ergo propter hoc', 'questionable-cause', 'The person decides that because two things go together, one must cause the other.'),
  f('post-hoc', 'Post hoc ergo propter hoc', 'questionable-cause', 'The person decides that because one thing came after another, the first must have caused it.'),
  f('wrong-direction', 'Wrong direction', 'questionable-cause', 'The person mixes up cause and effect, treating the result as if it were the reason.'),
  f('ignoring-a-common-cause', 'Ignoring a common cause', 'questionable-cause', 'The person says one thing causes another when a third thing actually causes both.', FALLACY_SOURCES.correlation),
  f('single-cause', 'Fallacy of the single cause', 'questionable-cause', 'The person looks for one simple cause of something that came from several causes acting together.'),
  f('furtive', 'Furtive fallacy', 'questionable-cause', 'The person assumes an outcome must have come from the hidden wrongdoing of those in charge.'),
  f('magical-thinking', 'Magical thinking', 'questionable-cause', 'The person believes a ritual, a thought or a wish by itself caused or will cause something to happen.'),
  // Statistical fallacies
  f('observational-interpretation', 'Observational interpretation fallacy', 'statistical', 'The person reads a link found in an observational study as proof that one thing causes the other.'),
  f('regression', 'Regression fallacy', 'statistical', 'The person credits a cause for what was only the natural rise and fall back toward usual.'),
  f('gamblers', "Gambler's fallacy", 'statistical', 'The person believes a run of one outcome makes a different outcome due next, as if chance keeps score.'),
  f('inverse-gamblers', "Inverse gambler's fallacy", 'statistical', 'The person sees an unlikely result and concludes it must have taken many tries before.'),
  f('p-hacking', 'p-hacking', 'statistical', 'The person trusts a striking result without noticing that many tests were run and only the best one reported.'),
  f('forking-paths', 'Garden of forking paths fallacy', 'statistical', "The person believes a single study can't be fooled by the many ways its data could have been sliced."),
  f('sunk-cost', 'Sunk cost fallacy', 'statistical', 'The person keeps going with something mainly because of the time, money or effort already put in.'),
  // Relevance fallacies
  f('appeal-to-the-stone', 'Appeal to the stone', 'relevance', 'The person dismisses a claim as absurd without showing why it is absurd.'),
  f('invincible-ignorance', 'Invincible ignorance', 'relevance', 'The person refuses to accept an argument whatever evidence is given.'),
  f('argument-from-ignorance', 'Argument from ignorance', 'relevance', "The person takes a claim as true because it hasn't been proven false, or false because it hasn't been proven true."),
  f('argument-from-repetition', 'Argument from repetition', 'relevance', 'The person repeats a point until others stop answering, then treats the silence as agreement.'),
  f('argument-from-silence', 'Argument from silence', 'relevance', 'The person draws a conclusion from what a source did not say.'),
  f('ignoratio-elenchi', 'Ignoratio elenchi', 'relevance', "The person makes an argument that may hold up but doesn't address the actual question."),
  // Red herring fallacies
  f('red-herring', 'Red herring', 'red-herring', 'The person answers a point by raising a different, unrelated one that pulls attention away from it.'),
  f('ad-hominem', 'Ad hominem', 'red-herring', 'The person attacks the one making an argument instead of the argument itself.'),
  f('circumstantial-ad-hominem', 'Circumstantial ad hominem', 'red-herring', "The person says someone must be wrong because of their situation or what they stand to gain."),
  f('poisoning-the-well', 'Poisoning the well', 'red-herring', 'The person brings up something damaging about someone so that nothing they say will be trusted.'),
  f('appeal-to-motive', 'Appeal to motive', 'red-herring', 'The person dismisses an idea by questioning why the other person is putting it forward.'),
  f('tone-policing', 'Tone policing', 'red-herring', 'The person focuses on the emotion in how something was said, instead of what was said, to discredit it.'),
  f('traitorous-critic', 'Traitorous critic fallacy', 'red-herring', "The person blames a critic's supposed loyalties for the criticism and tells them to stay out of it."),
  f('bulverism', 'Bulverism', 'red-herring', 'The person decides a claim is false because of the bias or psychology of whoever made it.'),
  f('appeal-to-authority', 'Appeal to authority', 'red-herring', 'The person treats a claim as true because of the position or authority of whoever said it.'),
  f('appeal-to-accomplishment', 'Appeal to accomplishment', 'red-herring', "The person judges a claim true or false by the speaker's achievements."),
  f('courtiers-reply', "Courtier's reply", 'red-herring', 'The person dismisses a criticism by saying the critic lacks the knowledge or credentials to comment.'),
  f('appeal-to-consequences', 'Appeal to consequences', 'red-herring', 'The person argues from the good or bad outcomes of believing something instead of whether it is true.'),
  f('appeal-to-emotion', 'Appeal to emotion', 'red-herring', "The person works on the listener's feelings instead of giving reasons."),
  f('appeal-to-fear', 'Appeal to fear', 'red-herring', 'The person stirs up fear, anxiety or prejudice toward the other side instead of giving reasons.'),
  f('appeal-to-flattery', 'Appeal to flattery', 'red-herring', 'The person uses excessive or insincere praise to win agreement.'),
  f('appeal-to-pity', 'Appeal to pity', 'red-herring', 'The person seeks agreement by stirring sympathy instead of giving reasons.'),
  f('appeal-to-ridicule', 'Appeal to ridicule', 'red-herring', "The person mocks the other position as laughable instead of engaging with it."),
  f('appeal-to-spite', 'Appeal to spite', 'red-herring', 'The person stirs bitterness or hostility toward the other side instead of giving reasons.'),
  f('judgmental-language', 'Judgmental language', 'red-herring', 'The person uses insulting or belittling words in place of an argument.'),
  f('pooh-pooh', 'Pooh-pooh', 'red-herring', "The person declares the other argument not worth considering."),
  f('style-over-substance', 'Style over substance', 'red-herring', 'The person leans on how good or catchy an argument sounds rather than whether it holds.'),
  f('wishful-thinking', 'Wishful thinking', 'red-herring', 'The person argues for something because it is pleasant to imagine, not because of evidence.'),
  f('appeal-to-nature', 'Appeal to nature', 'red-herring', 'The person judges something good or bad only by whether it is natural.'),
  f('appeal-to-novelty', 'Appeal to novelty', 'red-herring', 'The person says something is better only because it is new or modern.'),
  f('appeal-to-poverty', 'Appeal to poverty', 'red-herring', 'The person judges a claim right because the speaker is poor, or wrong because they are rich.'),
  f('appeal-to-tradition', 'Appeal to tradition', 'red-herring', 'The person says something is right only because it has long been believed or done.'),
  f('appeal-to-wealth', 'Appeal to wealth', 'red-herring', 'The person judges a claim right because the speaker is rich, or wrong because they are poor.'),
  f('appeal-to-force', 'Argumentum ad baculum', 'red-herring', 'The person backs their position with threats or force instead of reasons.'),
  f('appeal-to-the-people', 'Argumentum ad populum', 'red-herring', 'The person says something is true or good because many people believe it.'),
  f('association', 'Association fallacy', 'red-herring', 'The person decides two things are the same because they share some trait, as in guilt by association.'),
  f('logic-chopping', 'Logic chopping fallacy', 'red-herring', 'The person fixes on trivial details of an argument instead of its main point.'),
  f('ipse-dixit', 'Ipse dixit', 'red-herring', 'The person presents a claim as self-evident, with nothing behind it but their own say-so.'),
  f('chronological-snobbery', 'Chronological snobbery', 'red-herring', 'The person dismisses an idea because it was popular in an era that also believed things now known to be false.'),
  f('relative-privation', 'Fallacy of relative privation', 'red-herring', 'The person dismisses a complaint because there are bigger problems in the world.'),
  f('genetic', 'Genetic fallacy', 'red-herring', 'The person judges something only by where it came from, not by what it means now.'),
  f('entitled-to-my-opinion', "I'm entitled to my opinion", 'red-herring', 'The person shuts down disagreement by saying they are entitled to their opinion.'),
  f('naturalistic', 'Naturalistic fallacy', 'red-herring', 'The person decides what ought to be from facts alone.'),
  f('is-ought', 'Is–ought fallacy', 'red-herring', 'The person concludes what ought to be simply from how things are.'),
  f('naturalistic-fallacy-fallacy', 'Naturalistic fallacy fallacy', 'red-herring', 'The person insists no "ought" can ever follow from an "is", just because that step is usually invalid.'),
  f('straw-man', 'Straw man fallacy', 'red-herring', 'The person argues against a different, weaker version of what the other person actually said.'),
  f('texas-sharpshooter', 'Texas sharpshooter fallacy', 'red-herring', 'The person finds a pattern in a cluster of events after the fact and claims a cause for it.'),
  f('tu-quoque', 'Tu quoque', 'red-herring', "The person dismisses a point because whoever made it doesn't live up to it themselves."),
  f('two-wrongs', 'Two wrongs make a right', 'red-herring', 'The person assumes one wrong can be put right by doing another.'),
  f('vacuous-truth', 'Vacuous truth', 'red-herring', 'The person makes a claim that is technically true only because there is nothing it applies to.'),
];
