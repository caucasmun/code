import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import GameCard from '../components/GameCard';
import { setSearch, setDifficulty, resetFilters, selectFilteredGames } from '../features/games/gamesSlice';
import { DIFFICULTY_LABELS, DIFFICULTY_VALUES } from '../utils/constants';

/**
 * Главная страница — каталог игр с поиском и фильтром по сложности.
 */
export default function HomePage() {
  const dispatch = useDispatch();
  const filteredGames = useSelector(selectFilteredGames);
  const { search, difficulty } = useSelector((state) => state.games);
  const completedGames = useSelector((state) => state.progress.completedGames);
  const completedTasks = useSelector((state) => state.progress.completedTasks);
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    document.title = 'Код в игре — изучение Python через игры';
  }, []);

  const handleSearch = (event) => {
    dispatch(setSearch(event.target.value));
  };

  const handleDifficulty = (event) => {
    dispatch(setDifficulty(event.target.value));
  };

  const handleReset = () => {
    dispatch(resetFilters());
  };

  return (
    <div className="home">
      <section className="hero">
        <h1 className="hero-title">
          Учите <span className="hero-title__accent">Python</span>, играя
        </h1>
        <p className="hero__text">
          Python помогает создавать программы, автоматизировать задачи и разрабатывать игры. Изучайте его с нуля и запускайте собственный код прямо в браузере.
        </p>
        <div className="hero__actions">
          <button
            type="button"
            className="button button--primary"
            onClick={() => {
              const el = document.getElementById('catalog');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Выбрать игру
          </button>
          {!user ? (
            <Link to="/register" className="button button--ghost">
              Создать аккаунт
            </Link>
          ) : (
            <Link to="/progress" className="button button--ghost">
              Мой прогресс
            </Link>
          )}
        </div>
      </section>

      <section className="home-ege-promo" aria-labelledby="home-ege-title">
        <div className="home-ege-promo__content">
          <span className="profile-eyebrow">ЕГЭ · ИНФОРМАТИКА · ПОДГОТОВКА</span>
          <h2 id="home-ege-title">Готовься к ЕГЭ по информатике</h2>
          <p>Шаблоны и шпаргалки по заданиям № 1–23. Выбирай задание, редактируй Python-код и запускай его прямо на сайте.</p>
          <Link to="/tools?tab=ege" className="button button--primary">Открыть шаблоны ЕГЭ →</Link>
        </div>
        <div className="home-ege-promo__visual home-ege-promo__visual--image" aria-hidden="true">
          <img
            className="home-ege-promo__image"
            src="https://pic.rtbcdn.ru/video/2024-11-24/31/be/31bee896c845df969e9e4c94451c6a2b.jpg"
            alt=""
            loading="lazy"
            decoding="async"
          />
          <span className="home-ege-promo__image-label">ЕГЭ · ИНФОРМАТИКА</span>
        </div>
      </section>

      <section id="catalog" className="catalog" aria-labelledby="catalog-title">
        <h2 id="catalog-title" className="section-title">
          Каталог игр
        </h2>

        <div className="catalog__filters">
          <div className="field field--search">
            <label className="field__label" htmlFor="catalog-search">
              Поиск по названию или теме
            </label>
            <input
              id="catalog-search"
              type="search"
              className="field__input"
              placeholder="Например: массивы"
              value={search}
              onChange={handleSearch}
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="catalog-difficulty">
              Сложность
            </label>
            <select
              id="catalog-difficulty"
              className="field__input"
              value={difficulty}
              onChange={handleDifficulty}
            >
              <option value="all">Любая</option>
              {DIFFICULTY_VALUES.map((value) => (
                <option key={value} value={value}>
                  {DIFFICULTY_LABELS[value]}
                </option>
              ))}
            </select>
          </div>

          <button type="button" className="button button--ghost" onClick={handleReset}>
            Сбросить
          </button>
        </div>

        {filteredGames.length === 0 ? (
          <p className="catalog__empty">Ничего не найдено. Попробуйте изменить запрос или фильтр.</p>
        ) : (
          <div className="catalog__grid">
            {filteredGames.map((game) => (
              <GameCard
                key={game.slug}
                game={game}
                isCompleted={completedGames.includes(game.slug)}
                tasksDone={(completedTasks[game.slug] || []).length}
                tasksTotal={game.tasks.length}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
