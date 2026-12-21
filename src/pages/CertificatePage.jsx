import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { courseLessons } from '../data/course';

export default function CertificatePage() {
  const user = useSelector((state) => state.auth.user);
  const completedTasks = useSelector((state) => state.course.completedTasks);
  const completedLessons = courseLessons.filter((lesson) => lesson.practice.length > 0 && lesson.practice.every((task) => completedTasks.includes(lesson.slug + '/' + task.id)));
  const complete = completedLessons.length === courseLessons.length;
  let certificateName = user.email.split('@')[0];
  try {
    const profile = JSON.parse(localStorage.getItem('kod-v-igre:profile:' + user.id) || 'null');
    if (profile?.displayName?.trim()) certificateName = profile.displayName.trim();
  } catch { /* используем имя из email, если профиль недоступен */ }

  useEffect(() => { document.title = 'Сертификат — Код в игре'; }, []);

  if (!complete) {
    return <section className="certificate-locked"><span>🎓</span><h1>Сертификат пока недоступен</h1><p>Заверши все уроки курса Python, чтобы получить сертификат.</p><p>Пройдено {completedLessons.length} из {courseLessons.length} уроков.</p><Link className="button button--primary" to="/course">Вернуться к курсу</Link></section>;
  }

  return (
    <div className="certificate-page">
      <div className="certificate-actions"><Link to="/profile" className="button button--ghost">← В профиль</Link><button type="button" className="button button--primary" onClick={() => window.print()}>Скачать / распечатать PDF</button></div>
      <article className="certificate">
        <div className="certificate-inner">
          <p className="certificate-brand">КОД В ИГРЕ · PYTHON</p>
          <div className="certificate-emblem">🐍</div>
          <p className="certificate-kicker">СЕРТИФИКАТ</p>
          <h1>Об успешном завершении курса</h1>
          <p className="certificate-copy">Настоящий сертификат подтверждает, что</p>
          <h2 className="certificate-name">{certificateName}</h2>
          <p className="certificate-copy">успешно прошёл(ла) учебную программу «Python с нуля», выполнил(а) практические задания и завершил(а) итоговые проекты.</p>
          <div className="certificate-meta"><span><strong>{courseLessons.length}</strong> уроков</span><span><strong>{completedTasks.length}</strong> заданий</span><span><strong>{new Date().toLocaleDateString('ru-RU')}</strong> дата выдачи</span></div>
          <div className="certificate-footer"><span>Код в игре<br/><small>Образовательный проект</small></span><span className="certificate-seal">ЗАВЕРШЕНО</span></div>
        </div>
      </article>
      <p className="certificate-disclaimer">Это внутренний сертификат учебного проекта, а не документ государственного образца. Для сохранения выбери «Сохранить как PDF» в окне печати.</p>
    </div>
  );
}
