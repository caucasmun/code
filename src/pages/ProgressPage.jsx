import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ProgressBar from '../components/ProgressBar';
import { games, TOTAL_GAMES, TOTAL_TASKS } from '../data/games';
import { courseLessons, TOTAL_COURSE_TASKS } from '../data/course';
import { calculateStudyStreak, formatStudyTime } from '../utils/studyStats';
import {
  selectCompletedTasksCount,
  selectGamesProgressPercent,
  selectTasksProgressPercent,
} from '../features/progress/progressSlice';

/**
 * Страница «Мой прогресс».
 *
 * Доступна только авторизованным пользователям — гостя сюда
 * отправляет ProtectedRoute.
 */
export default function ProgressPage() {
  const user = useSelector((state) => state.auth.user);
  const completedGames = useSelector((state) => state.progress.completedGames);
  const completedTasks = useSelector((state) => state.progress.completedTasks);
  const stats = useSelector((state) => state.progress.stats);
  const storageWarning = useSelector((state) => state.progress.storageWarning);
  const courseTasks = useSelector((state) => state.course.completedTasks);
  const courseStorageWarning = useSelector((state) => state.course.storageWarning);
  const studyStats = useSelector((state) => state.course.studyStats);
  const studyStreak = calculateStudyStreak(studyStats.dailySeconds);
  const courseTasksDone = courseTasks.length;
  const coursePercent = TOTAL_COURSE_TASKS ? Math.round((courseTasksDone / TOTAL_COURSE_TASKS) * 100) : 0;
  const lessonsDone = courseLessons.filter((lesson) => lesson.practice.length > 0 && lesson.practice.every((task) => courseTasks.includes(lesson.slug + '/' + task.id))).length;
  const gamesPlayed = Object.values(stats).reduce((sum, item) => sum + (item.gamesPlayed || 0), 0);
  const gamesWon = Object.values(stats).reduce((sum, item) => sum + (item.gamesWon || 0), 0);

  const gamesPercent = useSelector(selectGamesProgressPercent);
  const tasksPercent = useSelector(selectTasksProgressPercent);
  const tasksDone = useSelector(selectCompletedTasksCount);

  useEffect(() => {
    document.title = 'Мой прогресс — Код в игре';
  }, []);

  return (
    <div className="progress-page">
      <header className="progress-page__header">
        <h1>Мой прогресс</h1>
        {user ? <p className="progress-page__subtitle">Аккаунт: {user.email}</p> : null}
      </header>

      {courseStorageWarning ? <p className="alert alert--warning" role="alert">{courseStorageWarning}</p> : null}
      {storageWarning ? (
        <p className="alert alert--warning" role="alert">
          {storageWarning}
        </p>
      ) : null}

      <section className="progress-page__summary" aria-label="Сводка прогресса">
        <div className="progress-page__card">
          <h2 className="progress-page__card-title">Пройдено игр</h2>
          <p className="progress-page__card-value">
            {completedGames.length} <span>/ {TOTAL_GAMES}</span>
          </p>
          <ProgressBar value={completedGames.length} max={TOTAL_GAMES} label="Игры" />
        </div>

        <div className="progress-page__card">
          <h2 className="progress-page__card-title">Выполнено заданий</h2>
          <p className="progress-page__card-value">
            {tasksDone} <span>/ {TOTAL_TASKS}</span>
          </p>
          <ProgressBar value={tasksDone} max={TOTAL_TASKS} label="Задания" />
        </div>

        <div className="progress-page__card">
          <h2 className="progress-page__card-title">Общий процент</h2>
          <p className="progress-page__card-value">
            {gamesPercent}% <span>игр</span>
          </p>
          <ProgressBar value={gamesPercent} max={100} label="Процент" />
          <p className="progress-page__card-note">Заданий выполнено: {tasksPercent}%</p>
        </div>
      </section>

      <section className="progress-page__course" aria-labelledby="progress-course-title">
        <div className="progress-page__section-heading">
          <div>
            <h2 id="progress-course-title" className="section-title">Курс Python</h2>
            <p className="progress-page__section-note">{lessonsDone} из {courseLessons.length} уроков завершено · {courseTasksDone} из {TOTAL_COURSE_TASKS} заданий</p>
          </div>
          <Link to="/course" className="button button--ghost button--small">Продолжить курс</Link>
        </div>
        <ProgressBar value={courseTasksDone} max={TOTAL_COURSE_TASKS} label="Прогресс курса Python" />
        <div className="course-study-summary" aria-label="Статистика обучения">
          <div><strong>{formatStudyTime(studyStats.totalSeconds)}</strong><span>Всего времени</span></div>
          <div><strong>{studyStreak} {studyStreak === 1 ? 'день' : studyStreak >= 2 && studyStreak <= 4 ? 'дня' : 'дней'}</strong><span>Серия занятий</span></div>
        </div>
      </section>

      <section className="progress-page__achievements" aria-labelledby="progress-achievements-title">
        <h2 id="progress-achievements-title" className="section-title">Достижения</h2>
        <div className="achievement-grid">
          {[
            { title: 'Первый шаг', description: 'Выполнено первое задание курса', unlocked: courseTasksDone >= 1, icon: '🌱' },
            { title: 'Уверенный старт', description: 'Завершено 5 уроков Python', unlocked: lessonsDone >= 5, icon: '📘' },
            { title: 'Знаток Python', description: 'Пройден весь курс', unlocked: coursePercent === 100, icon: '🐍' },
            { title: 'Игрок', description: 'Завершена первая игра', unlocked: completedGames.length >= 1, icon: '🎮' },
            { title: 'Мастер игр', description: 'Завершены все игры', unlocked: completedGames.length === TOTAL_GAMES, icon: '🏆' },
            { title: 'Практика', description: 'Сыграно 10 партий', unlocked: gamesPlayed >= 10, icon: '⭐' },
          ].map((achievement) => (
            <article key={achievement.title} className={'achievement-card' + (achievement.unlocked ? ' achievement-card--unlocked' : '')}>
              <span className="achievement-card__icon" aria-hidden="true">{achievement.icon}</span>
              <div><h3>{achievement.title}</h3><p>{achievement.description}</p></div>
              <span className="achievement-card__status">{achievement.unlocked ? 'Получено' : 'Закрыто'}</span>
            </article>
          ))}
        </div>
        <p className="progress-page__section-note">Сыграно партий: {gamesPlayed} · Побед: {gamesWon}. Достижения рассчитываются по сохранённому прогрессу.</p>
      </section>

      <section className="progress-page__games" aria-labelledby="progress-games-title">
        <h2 id="progress-games-title" className="section-title">
          Игры
        </h2>

        <ul className="progress-list">
          {games.map((game) => {
            const isCompleted = completedGames.includes(game.slug);
            const doneTasks = (completedTasks[game.slug] || []).length;
            const gameStats = stats[game.slug] || { gamesPlayed: 0, gamesWon: 0, bestScore: 0 };

            return (
              <li key={game.slug} className="progress-list__item">
                <div className="progress-list__main">
                  <h3 className="progress-list__title">
                    <Link to={`/game/${game.slug}`}>{game.title}</Link>
                  </h3>
                  <p className="progress-list__meta">
                    {isCompleted ? 'Пройдена' : 'Ещё не пройдена'} · заданий {doneTasks}/
                    {game.tasks.length} · сыграно {gameStats.gamesPlayed} · побед{' '}
                    {gameStats.gamesWon} · лучший счёт {gameStats.bestScore}
                  </p>
                  <ProgressBar
                    value={doneTasks}
                    max={game.tasks.length}
                    label="Задания"
                  />
                </div>

                <Link to={`/game/${game.slug}`} className="button button--ghost button--small">
                  Открыть
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
