// The writing helper uses one standard AI model. A model whose name says it is uncensored (or unfiltered) is never used for it: the helper stops with a plain notice instead.
export function helperModelProblem(model: string): 'uncensored' | null {
  return /uncensor|abliterat|unfilter/i.test(model) ? 'uncensored' : null;
}
