import type { ReactNode } from 'react';
import { Moon, Sun } from '@phosphor-icons/react';
import { useTheme } from '../components/hooks';
import seal from '../images/icon.svg';
import { NAME } from './common';

/** The top bar: name back to the home page, where you are, and the theme switch. */
export function UsageHeader({ crumb, children }: { crumb?: ReactNode; children?: ReactNode }) {
  const { evening, toggle } = useTheme(true);
  const label = evening ? 'Switch to daylight mode' : 'Switch to evening mode';
  return (
    <header className="u-bar">
      <div className="u-bar-in">
        <a className="u-brand" href="/">
          <img src={seal} width={24} height={24} alt="" />
          {NAME}
        </a>
        {crumb && <span className="u-crumb">{crumb}</span>}
        {children}
        <button type="button" className="theme" onClick={toggle} title={label} aria-label={label}>
          {evening ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
