import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';

const THEME_LABELS = { light: 'Светлая', dark: 'Тёмная', system: 'Системная' };

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('theme');
    return ['light', 'dark', 'system'].includes(saved) ? saved : 'system';
  } catch {
    return 'system';
  }
}

function getResolvedTheme(mode) {
  if (mode !== 'system') return mode;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function ThemeControl({ theme, onChange }) {
  const resolved = getResolvedTheme(theme);
  const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
  return (
    <button
      type="button"
      className="theme-control"
      onClick={() => onChange(next)}
      aria-label={`Тема: ${THEME_LABELS[theme]}. Переключить на ${THEME_LABELS[next].toLowerCase()} тему`}
      title={`Тема: ${THEME_LABELS[theme]}`}
    >
      <span className="theme-control__icon" aria-hidden="true">{resolved === 'dark' ? '☾' : '☼'}</span>
      <span className="theme-control__text">{THEME_LABELS[theme]}</span>
    </button>
  );
}

export default function Layout({ children }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    const applyTheme = () => {
      document.documentElement.setAttribute('data-theme', getResolvedTheme(theme));
      document.documentElement.setAttribute('data-theme-mode', theme);
    };
    applyTheme();

    if (theme !== 'system' || !window.matchMedia) return undefined;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => applyTheme();
    media.addEventListener?.('change', handleChange);
    return () => media.removeEventListener?.('change', handleChange);
  }, [theme]);

  const changeTheme = (next) => {
    setTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Тема продолжит работать до закрытия страницы.
    }
  };

  const closeMenu = () => setMenuOpen(false);
  const handleLogout = () => {
    closeMenu();
    dispatch(logout());
  };

  return (
    <div className="layout">
      <header className="layout__header">
        <div className="container layout__header-inner">
          <Link to="/" className="layout__logo" onClick={closeMenu} aria-label="Code — главная">
            <span className="layout__logo-mark" aria-hidden="true"><span>{'</>'}</span></span>
            <span className="layout__logo-name">code<span>.</span></span>
          </Link>

          <button
            type="button"
            className={`layout__burger ${menuOpen ? 'layout__burger--open' : ''}`}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setMenuOpen((value) => !value)}
          >
            <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
          </button>

          <nav id="main-navigation" className={`layout__nav ${menuOpen ? 'layout__nav--open' : ''}`} aria-label="Основная навигация">
            <NavLink to="/" end className="layout__link" onClick={closeMenu}>Игры</NavLink>
            <NavLink to="/course" className="layout__link" onClick={closeMenu}>Курс</NavLink>
            <NavLink to="/sandbox" className="layout__link" onClick={closeMenu}>Песочница</NavLink>
            <NavLink to="/tools" className="layout__link" onClick={closeMenu}>Инструменты</NavLink>
            <NavLink to="/progress" className="layout__link" onClick={closeMenu}>Прогресс</NavLink>
            {user ? (
              <>
                <NavLink to="/profile" className="layout__profile-link" onClick={closeMenu} title={user.email} aria-label={`Профиль: ${user.email}`}>
                  <span className="layout__avatar" aria-hidden="true">{(user.email || "U").trim().charAt(0).toUpperCase()}</span>
                  <span className="layout__profile-label">Профиль</span>
                </NavLink>
                <button type="button" className="button button--ghost" onClick={handleLogout}>Выйти</button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="layout__link" onClick={closeMenu}>Вход</NavLink>
                <NavLink to="/register" className="button button--primary" onClick={closeMenu}>Регистрация</NavLink>
              </>
            )}
            <ThemeControl theme={theme} onChange={changeTheme} />
          </nav>
        </div>
      </header>

      <main className="layout__main">
        <div className="container">{children}</div>
      </main>

      <nav className="mobile-nav" aria-label="Быстрая навигация">
        <NavLink to="/" end className="mobile-nav__item" aria-label="Игры" onClick={closeMenu}>
          <span className="mobile-nav__icon" aria-hidden="true">⌂</span><span>Игры</span>
        </NavLink>
        <NavLink to="/course" className="mobile-nav__item" aria-label="Курс" onClick={closeMenu}>
          <span className="mobile-nav__icon" aria-hidden="true">▤</span><span>Курс</span>
        </NavLink>
        <NavLink to="/tools" className="mobile-nav__item" aria-label="Инструменты" onClick={closeMenu}><span className="mobile-nav__icon" aria-hidden="true">⌘</span><span>Инструменты</span></NavLink>
        <NavLink to="/sandbox" className="mobile-nav__item" aria-label="Практика" onClick={closeMenu}>
          <span className="mobile-nav__icon mobile-nav__icon--code" aria-hidden="true">{'</>'}</span><span>Практика</span>
        </NavLink>
        <NavLink to="/progress" className="mobile-nav__item" aria-label="Прогресс" onClick={closeMenu}>
          <span className="mobile-nav__icon" aria-hidden="true">◴</span><span>Прогресс</span>
        </NavLink>
        <NavLink to={user ? '/profile' : '/login'} className="mobile-nav__item" aria-label={user ? 'Профиль' : 'Вход'} onClick={closeMenu}>
          <span className="mobile-nav__icon" aria-hidden="true">◎</span><span>{user ? 'Профиль' : 'Вход'}</span>
        </NavLink>
      </nav>

      <footer className="layout__footer">
        <div className="container layout__footer-inner">
          <p>Code — учебная платформа для изучения Python через практику.</p>
          <p className="layout__footer-note">Данные аккаунта и прогресса хранятся только в вашем браузере.</p>
        </div>
      </footer>
    </div>
  );
}
