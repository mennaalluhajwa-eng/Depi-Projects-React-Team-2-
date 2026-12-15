import { usePreferences } from '../../context/PreferencesContext';

export const ThemeToggle = () => {
  const { theme, toggleTheme } = usePreferences();

  return (
    <button
      type="button"
      className="btn btn-outline btn-sm"
      aria-label="Toggle theme"
      onClick={toggleTheme}
    >
      {theme === 'dark' ? 'Light' : 'Dark'} Mode
    </button>
  );
};
