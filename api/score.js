export function tally(events) {
  return events.reduce(
    (score, event) => {
      score[event.side]++;
      return score;
    },
    [0, 0],
  );
}
