import { describe, expect, it } from 'vitest';
import { courseLessons, TOTAL_LESSONS, TOTAL_COURSE_TASKS, getLessonBySlug, getNextLesson } from './index';

describe('Python course', () => {
  it('contains 42 lessons in a stable learning order', () => {
    expect(TOTAL_LESSONS).toBe(42);
    expect(courseLessons[0].slug).toBe('start-python');
    expect(courseLessons.at(-1).slug).toBe('project-quest');
    expect(new Set(courseLessons.map((lesson) => lesson.slug)).size).toBe(27);
  });

  it('provides theory and an executable practice task in every lesson', () => {
    expect(TOTAL_COURSE_TASKS).toBe(42);
    for (const lesson of courseLessons) {
      expect(lesson.theory.length).toBeGreaterThan(0);
      expect(lesson.practice.length).toBeGreaterThan(0);
      expect(typeof lesson.practice[0].expectedOutput).toBe('string');
    }
  });

  it('includes the four practical projects', () => {\n    const projects = courseLessons.filter((lesson) => lesson.slug.startsWith('project-'));\n    expect(projects.map((lesson) => lesson.slug)).toEqual([\n      'project-number', 'project-calculator', 'project-tasks', 'project-quest',\n    ]);\n  });\n\n  it('resolves lesson navigation', () => {
    expect(getLessonBySlug('input').number).toBe(6);
    expect(getNextLesson('input').slug).toBe('type-conversion');
    expect(getNextLesson('final-project').slug).toBe('basics-python');\n    expect(getNextLesson('project-quest')).toBeNull();
  });
});
