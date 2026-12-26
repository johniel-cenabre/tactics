/** What wins the current battle: the stage's objectives, or the standard two. */
export function battleGoals(story) {
  return story?.objectives?.length
    ? story.objectives
    : [{ text: 'Defeat every enemy' }, { text: 'Or hold the center when the rounds run out' }];
}
