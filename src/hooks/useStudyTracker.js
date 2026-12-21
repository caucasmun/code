import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { recordStudyTime } from '../features/course/courseSlice';
import { getLocalDayKey } from '../utils/studyStats';

const TICK_SECONDS = 15;

/**
 * Считает время только пока вкладка с курсом открыта и видима.
 * Для гостей таймер не сохраняется: персональная статистика привязана к аккаунту.
 */
export default function useStudyTracker() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const completedTasks = useSelector((state) => state.course.completedTasks);
  const studyStats = useSelector((state) => state.course.studyStats);
  const userId = user?.id;

  useEffect(() => {
    if (!userId || typeof document === 'undefined') return undefined;

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      dispatch(recordStudyTime({
        userId,
        seconds: TICK_SECONDS,
        day: getLocalDayKey(),
        completedTasks,
        studyStats,
      }));
    }, TICK_SECONDS * 1000);

    return () => window.clearInterval(timer);
  }, [dispatch, userId, completedTasks, studyStats]);
}
