import { isSameDay } from './is-same-day';

describe("AC-TASK-09: the user's time zone decides when a day starts", () => {
  // 23:30 and 00:30 in Madrid in winter, both on 15 January in UTC
  const beforeMidnight = new Date('2027-01-15T22:30:00Z');
  const afterMidnight = new Date('2027-01-15T23:30:00Z');

  it('splits the days at local midnight', () => {
    expect(isSameDay(beforeMidnight, afterMidnight, 'Europe/Madrid')).toBe(
      false,
    );
    expect(isSameDay(beforeMidnight, afterMidnight, 'UTC')).toBe(true);
  });

  it('follows daylight saving time', () => {
    // In summer, midnight in Madrid is 22:00 UTC instead of 23:00
    const before = new Date('2027-07-15T21:30:00Z');
    const after = new Date('2027-07-15T22:30:00Z');

    expect(isSameDay(before, after, 'Europe/Madrid')).toBe(false);
  });

  it('does not match the same date in another year', () => {
    const nextYear = new Date('2028-01-15T22:30:00Z');

    expect(isSameDay(beforeMidnight, nextYear, 'Europe/Madrid')).toBe(false);
  });
});
