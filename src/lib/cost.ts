export function estimateCostUsd(model: string, inputTokens: number, outputTokens: number) {
  const inPer1k = Number(process.env.COST_INPUT_PER_1K ?? 0);
  const outPer1k = Number(process.env.COST_OUTPUT_PER_1K ?? 0);

  const cost = (inputTokens / 1000) * inPer1k + (outputTokens / 1000) * outPer1k;
  return Math.round(cost * 1e6) / 1e6;
}
