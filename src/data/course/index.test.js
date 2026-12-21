import { describe, expect, it } from 'vitest';
import { courseLessons, TOTAL_LESSONS, TOTAL_COURSE_TASKS, getLessonBySlug, getNextLesson } from './index';

describe('Python course', () => {
  it('contains 27 lessons in a stable learning order', () => {
    expect(TOTAL_LESSONS).toBe(27);
    expect(courseLessons[0].slug).toBe('start-python');
    expect(courseLessons.at(-1).slug).toBe('final-project');
    expect(new Set(courseLessons.map((lesson) => lesson.slug)).size).toBe(27);
  });

  it('provides theory and an executable practice task in every lesson', () => {
    expect(TOTAL_COURSE_TASKS).toBe(27);
    for (const lesson of courseLessons) {
      expect(lesson.theory.length).toBeGreaterThan(0);
      expect(lesson.practice.length).toBeGreaterThan(0);
      expect(typeof lesson.practice[0].expectedOutput).toBe('string');
    }
  });

  it('resolves lesson navigation', () => {
    expect(getLessonBySlug('input').number).toBe(6);
    expect(getNextLesson('input').slug).toBe('type-conversion');
    expect(getNextLesson('final-project')).toBeNull();
  });
});
