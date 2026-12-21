import { describe, expect, it } from 'vitest';
import {
  courseLessons,
  TOTAL_LESSONS,
  TOTAL_COURSE_TASKS,
  getLessonBySlug,
  getNextLesson,
  getPreviousLesson,
  getCourseTaskIds,
} from './index';

describe('Python course curriculum', () => {
  it('contains 42 lessons in a deliberate beginner-to-project sequence', () => {
    expect(TOTAL_LESSONS).toBe(42);
    expect(courseLessons[0].slug).toBe('start-python');
    expect(courseLessons.at(-1).slug).toBe('project-quest');
    expect(new Set(courseLessons.map((lesson) => lesson.slug)).size).toBe(TOTAL_LESSONS);
    expect(courseLessons.findIndex((lesson) => lesson.slug === 'input'))
      .toBeLessThan(courseLessons.findIndex((lesson) => lesson.slug === 'type-conversion'));
    expect(courseLessons.findIndex((lesson) => lesson.slug === 'functions'))
      .toBeLessThan(courseLessons.findIndex((lesson) => lesson.slug === 'return'));
    expect(courseLessons.findIndex((lesson) => lesson.slug === 'files'))
      .toBeLessThan(courseLessons.findIndex((lesson) => lesson.slug === 'file-work'));
  });

  it('contains two original, executable exercises in every lesson', () => {
    expect(TOTAL_COURSE_TASKS).toBe(84);
    for (const lesson of courseLessons) {
      expect(lesson.theory).toHaveLength(3);
      expect(lesson.practice).toHaveLength(2);
      expect(lesson.intro.length).toBeGreaterThan(40);
      expect(lesson.theory.every((block) => block.text.length > 30)).toBe(true);
      expect(lesson.theory.some((block) => Boolean(block.code))).toBe(true);
      for (const task of lesson.practice) {
        expect(task.id).toMatch(/^v2-/);
        expect(task.title.length).toBeGreaterThan(4);
        expect(task.description.length).toBeGreaterThan(20);
        expect(typeof task.expectedOutput).toBe('string');
        expect(task.hints.length).toBeGreaterThan(0);
      }
      expect(new Set(lesson.practice.map((task) => task.id)).size).toBe(lesson.practice.length);
    }
  });

  it('uses globally unique progress identifiers and keeps the previous progress namespace separate', () => {
    const ids = getCourseTaskIds();
    expect(ids).toHaveLength(TOTAL_COURSE_TASKS);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id.includes('/v2-'))).toBe(true);
  });

  it('includes four guided projects at the end of the course', () => {
    const projects = courseLessons.filter((lesson) => lesson.slug.startsWith('project-'));
    expect(projects.map((lesson) => lesson.slug)).toEqual([
      'project-number', 'project-calculator', 'project-tasks', 'project-quest',
    ]);
  });

  it('resolves lesson navigation in both directions', () => {
    expect(getLessonBySlug('input').number).toBe(6);
    expect(getNextLesson('input').slug).toBe('type-conversion');
    expect(getPreviousLesson('type-conversion').slug).toBe('input');
    expect(getNextLesson('project-quest')).toBeNull();
    expect(getPreviousLesson('start-python')).toBeNull();
  });
});
