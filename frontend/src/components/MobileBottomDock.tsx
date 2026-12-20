import { Briefcase, FileText, LayoutGrid, MessageSquare } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ResumeDocument } from '../data/profile';

type DockTab = 'askmybot' | 'projects' | 'experience';

interface MobileBottomDockProps {
  onOpenResume: (id: ResumeDocument['id']) => void;
  onJumpToBot: () => void;
}

export function MobileBottomDock({ onOpenResume, onJumpToBot }: MobileBottomDockProps) {
  const [active, setActive] = useState<DockTab>('askmybot');

  useEffect(() => {
    const ids: DockTab[] = ['askmybot', 'projects', 'experience'];
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActive(visible[0].target.id as DockTab);
        }
      },
      { threshold: [0.25, 0.55], rootMargin: '-15% 0px -30% 0px' }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const jumpTo = (id: DockTab) => {
    setActive(id);
    if (id === 'askmybot') {
      onJumpToBot();
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const navItemStyle = (isActive: boolean) => ({
    backgroundColor: isActive ? 'var(--accent-primary)' : 'transparent',
    color: isActive ? 'var(--accent-primary-ink)' : 'var(--text-primary)',
    borderColor: isActive ? 'var(--border-ink)' : 'transparent',
  });

  return (
    <nav
      className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-1.5rem)] max-w-[368px] -translate-x-1/2 items-center justify-between gap-1 rounded-full border-2 p-1.5 lg:hidden"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-ink)',
        boxShadow: 'var(--shadow-lg)',
      }}
      aria-label="Mobile quick navigation"
    >
      <button
        type="button"
        onClick={() => jumpTo('askmybot')}
        className="brutal-focus flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-3 py-2 font-mono text-xs font-bold transition-transform active:scale-95"
        style={navItemStyle(active === 'askmybot')}
      >
        <MessageSquare className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
        <span>Chat</span>
      </button>

      <button
        type="button"
        onClick={() => jumpTo('projects')}
        className="brutal-focus flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-3 py-2 font-mono text-xs font-bold transition-transform active:scale-95"
        style={navItemStyle(active === 'projects')}
      >
        <LayoutGrid className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
        <span>Work</span>
      </button>

      <button
        type="button"
        onClick={() => jumpTo('experience')}
        className="brutal-focus flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-3 py-2 font-mono text-xs font-bold transition-transform active:scale-95"
        style={navItemStyle(active === 'experience')}
      >
        <Briefcase className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
        <span>Roles</span>
      </button>

      <button
        type="button"
        onClick={() => onOpenResume('fullstack')}
        className="brutal-focus flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-3 py-2 font-mono text-xs font-bold transition-transform active:scale-95"
        style={{
          backgroundColor: 'var(--bg-inset)',
          color: 'var(--text-primary)',
          borderColor: 'var(--border-ink)',
        }}
      >
        <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
        <span>CV</span>
      </button>
    </nav>
  );
}
