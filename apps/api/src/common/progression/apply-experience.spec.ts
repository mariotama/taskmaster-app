import { applyExperience } from './apply-experience';

describe('AC-PROG-02: a reward can be enough for several levels', () => {
  const newUser = { level: 1, currentXp: 0, xpToNextLevel: 100 };

  it('gains them all at once and keeps the leftover XP', () => {
    // 100 for level 2, 200 for level 3 and 50 left
    expect(applyExperience(newUser, 350)).toEqual({
      level: 3,
      currentXp: 50,
      xpToNextLevel: 300,
    });
  });

  it('levels up with the exact XP needed', () => {
    expect(applyExperience(newUser, 300)).toEqual({
      level: 3,
      currentXp: 0,
      xpToNextLevel: 300,
    });
  });

  it('stays on the level when 1 XP is missing', () => {
    expect(applyExperience(newUser, 299)).toEqual({
      level: 2,
      currentXp: 199,
      xpToNextLevel: 200,
    });
  });
});
