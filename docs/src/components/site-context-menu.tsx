'use client';

import type { ReactNode } from 'react';
import { useTheme } from 'next-themes';
import {
  ArrowLeft01Icon,
  ArrowUp01Icon,
  BookOpen01Icon,
  ComputerIcon,
  Copy01Icon,
  GithubIcon,
  Home01Icon,
  Link01Icon,
  Moon02Icon,
  Shield01Icon,
  Sun03Icon,
  UserIcon,
} from '@hugeicons/core-free-icons';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from './ui/context-menu';
import { Icon } from './icon';
import { REPO, RUN_CMD } from '@/lib/site';

// The site's own right-click menu (shadcn ContextMenu over the whole page).
export function SiteContextMenu({ children }: { children: ReactNode }) {
  const { theme, setTheme } = useTheme();
  const go = (href: string) => (window.location.href = href);
  const copy = (text: string) => navigator.clipboard?.writeText(text);

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div className="min-h-dvh">{children}</div>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuLabel>envpreflight</ContextMenuLabel>
        <ContextMenuItem onSelect={() => history.back()}>
          <Icon icon={ArrowLeft01Icon} size={18} /> Back
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => window.scrollTo({ top: 0 })}>
          <Icon icon={ArrowUp01Icon} size={18} /> Back to top
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={() => copy(RUN_CMD)}>
          <Icon icon={Copy01Icon} size={18} /> Copy run command
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => copy(window.location.href)}>
          <Icon icon={Link01Icon} size={18} /> Copy page link
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={() => go('/')}>
          <Icon icon={Home01Icon} size={18} /> Home
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => go('/docs')}>
          <Icon icon={BookOpen01Icon} size={18} /> Docs
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => go('/about')}>
          <Icon icon={UserIcon} size={18} /> About
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => go('/privacy')}>
          <Icon icon={Shield01Icon} size={18} /> Privacy and legal
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => window.open(REPO, '_blank', 'noopener')}>
          <Icon icon={GithubIcon} size={18} /> GitHub
          <ContextMenuShortcut>↗</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <Icon icon={theme === 'dark' ? Moon02Icon : theme === 'light' ? Sun03Icon : ComputerIcon} size={18} /> Theme
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup value={theme} onValueChange={setTheme}>
              <ContextMenuRadioItem value="system">System</ContextMenuRadioItem>
              <ContextMenuRadioItem value="light">Light</ContextMenuRadioItem>
              <ContextMenuRadioItem value="dark">Dark</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}
