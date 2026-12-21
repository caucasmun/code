import { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleCourseTask } from '../features/course/courseSlice';
import { courseLessons } from '../data/course';

/**
 * Прогресс текущей версии курса.
 * Идентификаторы v2 не смешиваются со старыми отметками из предыдущей программы.
 */
export default function useCourseProgress(lessonSlug) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const completedTasks = useSelector((state) => state.course.completedTasks);
  const studyStats = useSelector((state) => state.course.studyStats);
  const storageWarning = useSelector((state) => state.course.storageWarning);

  const userId = user ? user.id : null;
  const canEdit = Boolean(userId);
  const currentLesson = courseLessons.find((lesson) => lesson.slug === lessonSlug);

  const currentTaskIds = useMemo(
    () => new Set((currentLesson?.practice || []).map((task) => String(task.id))),
    [currentLesson],
  );

  const toggleTaskCompletion = useCallback(
    (taskId) => {
      if (!canEdit || !currentTaskIds.has(String(taskId))) return;
      dispatch(toggleCourseTask({ userId, taskId: `${lessonSlug}/${taskId}`, completedTasks, studyStats }));
    },
    [dispatch, canEdit, currentTaskIds, userId, lessonSlug, completedTasks, studyStats],
  );

  const isTaskCompleted = useCallback(
    (taskId) => completedTasks.includes(`${lessonSlug}/${taskId}`),
    [completedTasks, lessonSlug],
  );

  const lessonCompletedIds = useMemo(
    () =>
      completedTasks
        .filter((id) => id.startsWith(`${lessonSlug}/`))
        .map((id) => id.slice(lessonSlug.length + 1))
        .filter((id) => currentTaskIds.has(id)),
    [completedTasks, lessonSlug, currentTaskIds],
  );

  return {
    canEdit,
    isTaskCompleted,
    lessonCompletedIds,
    completedTasks,
    storageWarning,
    toggleTaskCompletion,
  };
}
