import type { ReactNode } from 'react';
import { Moon, Sun } from '@phosphor-icons/react';
import { useTheme } from '../components/hooks';
import { NAME } from './common';

/** The top bar: name back to the home page, where you are, and the theme switch. */
export function UsageHeader({ crumb }: { crumb: ReactNode }) {
  const { evening, toggle } = useTheme(true);
  const label = evening ? 'Switch to daylight mode' : 'Switch to evening mode';
  return (
    <header className="u-bar">
      <div className="u-bar-in">
        <a className="u-brand" href="/">
          {NAME}
        </a>
        <span className="u-crumb">{crumb}</span>
        <button type="button" className="theme" onClick={toggle} title={label} aria-label={label}>
          {evening ? <Sun size={16} weight="bold" aria-hidden="true" /> : <Moon size={16} weight="bold" aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
