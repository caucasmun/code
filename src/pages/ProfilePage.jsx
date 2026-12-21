import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { courseLessons } from '../data/course';
import { games } from '../data/games';
import { calculateStudyStreak, formatStudyTime } from '../utils/studyStats';

const AVATARS = ['🐍', '🧑‍💻', '👾', '🦊', '🐼', '🚀', '🦉', '🎮'];
const TOPICS = ['Основы Python', 'Условия', 'Циклы', 'Строки и списки', 'Словари', 'Функции', 'Файлы', 'ООП', 'Алгоритмы', 'Проекты'];
const EMPTY_PROFILE = { displayName: '', avatar: '🐍', favoriteTopics: [] };

function readProfile(userId) {
  try {
    const value = JSON.parse(localStorage.getItem('kod-v-igre:profile:' + userId) || 'null');
    return value && typeof value === 'object' ? { ...EMPTY_PROFILE, ...value } : EMPTY_PROFILE;
  } catch {
    return EMPTY_PROFILE;
  }
}

export default function ProfilePage() {
  const user = useSelector((state) => state.auth.user);
  const completedTasks = useSelector((state) => state.course.completedTasks);
  const studyStats = useSelector((state) => state.course.studyStats);
  const completedGames = useSelector((state) => state.progress.completedGames);
  const gameStats = useSelector((state) => state.progress.stats);
  const [profile, setProfile] = useState(() => readProfile(user?.id));
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    document.title = 'Мой профиль — Код в игре';
  }, []);

  useEffect(() => {
    setProfile(readProfile(user?.id));
  }, [user?.id]);

  const completedLessonList = useMemo(() => courseLessons.filter((lesson) =>
    lesson.practice.length > 0 && lesson.practice.every((task) => completedTasks.includes(lesson.slug + '/' + task.id))
  ), [completedTasks]);
  const lessonsDone = completedLessonList.length;
  const xp = completedTasks.length * 25 + completedGames.length * 50 + Math.min(300, Math.floor((studyStats.totalSeconds || 0) / 60));
  const level = Math.floor(xp / 200) + 1;
  const levelProgress = xp % 200;
  const streak = calculateStudyStreak(studyStats.dailySeconds || {});
  const gamesPlayed = Object.values(gameStats || {}).reduce((sum, item) => sum + (item.gamesPlayed || 0), 0);
  const achievements = [
    { icon: '🌱', title: 'Первый шаг', detail: 'Выполнено первое задание', unlocked: completedTasks.length >= 1 },
    { icon: '📚', title: 'Ученик', detail: 'Завершено 5 уроков', unlocked: lessonsDone >= 5 },
    { icon: '🎮', title: 'Игрок', detail: 'Пройдена первая игра', unlocked: completedGames.length >= 1 },
    { icon: '🔥', title: 'Серия', detail: 'Три дня занятий подряд', unlocked: streak >= 3 },
    { icon: '🏆', title: 'Выпускник', detail: 'Пройден весь курс', unlocked: lessonsDone === courseLessons.length },
  ];

  const update = (patch) => {
    setProfile((current) => ({ ...current, ...patch }));
    setSaved(false);
  };
  const toggleTopic = (topic) => {
    const next = profile.favoriteTopics.includes(topic)
      ? profile.favoriteTopics.filter((item) => item !== topic)
      : [...profile.favoriteTopics, topic];
    update({ favoriteTopics: next });
  };
  const save = () => {
    try {
      localStorage.setItem('kod-v-igre:profile:' + user.id, JSON.stringify(profile));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  };

  return (
    <div className="profile-page">
      <header className="profile-hero">
        <div className="profile-avatar" aria-hidden="true">{profile.avatar}</div>
        <div>
          <p className="profile-eyebrow">ЛИЧНЫЙ КАБИНЕТ</p>
          <h1>{profile.displayName || user.email.split('@')[0]}</h1>
          <p className="profile-muted">{user.email}</p>
          <span className="profile-level">Уровень {level} · {xp} XP</span>
        </div>
      </header>

      <section className="profile-panel">
        <div className="profile-section-heading">
          <div><h2>Профиль</h2><p>Настройте отображаемое имя, аватар и интересы.</p></div>
        </div>
        <label className="profile-label" htmlFor="profile-name">Отображаемое имя</label>
        <input id="profile-name" className="field__input" value={profile.displayName} maxLength={32} placeholder="Как к вам обращаться" onChange={(event) => update({ displayName: event.target.value })} />
        <p className="profile-label">Аватар</p>
        <div className="profile-avatars">{AVATARS.map((avatar) => <button key={avatar} type="button" className={'profile-avatar-option ' + (profile.avatar === avatar ? 'is-selected' : '')} aria-pressed={profile.avatar === avatar} onClick={() => update({ avatar })}>{avatar}</button>)}</div>
        <p className="profile-label">Любимые темы</p>
        <div className="profile-topics">{TOPICS.map((topic) => <button key={topic} type="button" className={'profile-topic ' + (profile.favoriteTopics.includes(topic) ? 'is-selected' : '')} aria-pressed={profile.favoriteTopics.includes(topic)} onClick={() => toggleTopic(topic)}>{topic}</button>)}</div>
        <div className="profile-save-row"><button type="button" className="button button--primary" onClick={save}>Сохранить профиль</button>{saved ? <span role="status">Изменения сохранены</span> : null}</div>
      </section>

      <section className="profile-panel">
        <h2>Опыт и уровень</h2>
        <div className="profile-xp-row"><strong>Уровень {level}</strong><span>{levelProgress} / 200 XP до следующего уровня</span></div>
        <div className="profile-xp-track"><span style={{ width: (levelProgress / 200 * 100) + '%' }} /></div>
        <div className="profile-stats-grid">
          <div><strong>{completedTasks.length}</strong><span>Заданий решено</span></div>
          <div><strong>{lessonsDone}/{courseLessons.length}</strong><span>Уроков пройдено</span></div>
          <div><strong>{completedGames.length}/{games.length}</strong><span>Игр пройдено</span></div>
          <div><strong>{gamesPlayed}</strong><span>Игр сыграно</span></div>
          <div><strong>{formatStudyTime(studyStats.totalSeconds || 0)}</strong><span>Время обучения</span></div>
          <div><strong>{streak}</strong><span>Дней серия</span></div>
        </div>
      </section>

      <section className="profile-panel">
        <div className="profile-section-heading"><div><h2>Пройденные уроки</h2><p>{lessonsDone} уроков завершено</p></div><Link className="button button--ghost button--small" to="/course">Все уроки</Link></div>
        {completedLessonList.length ? <ul className="profile-completed-lessons">{completedLessonList.map((lesson) => <li key={lesson.slug}><Link to={"/course/" + lesson.slug}><span>{lesson.icon}</span><span>Урок {lesson.number}: {lesson.title}</span><strong>Пройден</strong></Link></li>)}</ul> : <p className="profile-muted">Здесь появятся уроки, после того как ты выполнишь все задания в них.</p>}
      </section>

      <section className="profile-panel">
        <div className="profile-section-heading"><div><h2>Достижения</h2><p>{achievements.filter((item) => item.unlocked).length} из {achievements.length} открыто</p></div></div>
        <div className="profile-achievements">{achievements.map((item) => <article key={item.title} className={'profile-achievement ' + (item.unlocked ? 'is-unlocked' : '')}><span>{item.icon}</span><div><strong>{item.title}</strong><p>{item.detail}</p></div><small>{item.unlocked ? 'Получено' : 'Закрыто'}</small></article>)}</div>
      </section>

      <section className="profile-actions">
        <Link className="button button--primary" to="/course">Продолжить обучение</Link>
        <Link className="button button--ghost" to="/certificate">Мой сертификат</Link>
      </section>
    </div>
  );
}
