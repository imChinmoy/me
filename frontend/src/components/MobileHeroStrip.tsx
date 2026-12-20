import { FileText, Mail } from 'lucide-react';
import { PROFILE, type ResumeDocument } from '../data/profile';
import { RiveSlot } from './rive/RiveSlot';
import type { ThemeMode } from './TopBar';

interface MobileHeroStripProps {
  theme: ThemeMode;
  onOpenResume: (id: ResumeDocument['id']) => void;
}

/**
 * Ultra-compact mobile-only identity pill card placed above AskMyBot
 * so mobile visitors immediately see Chinmoy + the AI chatbot above the fold.
 */
export function MobileHeroStrip({ theme, onOpenResume }: MobileHeroStripProps) {
  const activeAvatarUrl = theme === 'blue' ? '/avatar-blue.webp' : PROFILE.avatarUrl;

  return (
    <section
      data-intro="sidebar"
      className="brutal-card relative overflow-hidden p-4 lg:hidden"
      aria-label="Profile summary"
    >
      <div className="flex items-center gap-3.5">
        {/* Organic blob avatar */}
        <div className="relative shrink-0">
          <span
            aria-hidden="true"
            className="avatar-blob-frame absolute -bottom-1 -right-1 h-[74px] w-[74px] border-2"
            style={{
              backgroundColor: 'var(--accent-primary)',
              borderColor: 'var(--border-ink)',
            }}
          />
          <img
            src={activeAvatarUrl}
            alt={`Photo of ${PROFILE.name}`}
            width={512}
            height={512}
            className="avatar-blob-frame relative h-[74px] w-[74px] border-2 object-cover"
            style={{
              borderColor: 'var(--border-ink)',
              backgroundColor: 'var(--bg-inset)',
            }}
            loading="eager"
            decoding="async"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1
              className="truncate text-lg font-bold leading-tight tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {PROFILE.name}
            </h1>
            <span className="brutal-status-pill soft-float py-1 text-[11px]">
              <RiveSlot
                src="/rive/status-badge.riv"
                artboard="StatusDot"
                stateMachine="PulseState"
                inputName="active"
                inputValue={true}
                width={8}
                height={8}
                fallback={
                  <span
                    className="status-breathe h-2 w-2 rounded-full"
                    style={{ backgroundColor: 'var(--status-dot)' }}
                  />
                }
              />
              <span>Open</span>
            </span>
          </div>
          <p
            className="mt-0.5 truncate font-mono text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            @{PROFILE.handle} · AKGEC ’28
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <a
              href={`mailto:${PROFILE.email}?subject=Opportunity%20for%20Chinmoy%20Senapoti`}
              className="brutal-btn brutal-btn-primary brutal-focus px-3 py-1.5 text-xs"
            >
              <Mail className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>Contact</span>
            </a>
            <button
              type="button"
              onClick={() => onOpenResume('fullstack')}
              className="brutal-btn brutal-btn-neutral brutal-focus px-3 py-1.5 text-xs"
            >
              <FileText className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Resumes</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable compact stat pills */}
      <div className="no-scrollbar mt-3 flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5">
        {PROFILE.stats.map((stat) => (
          <span
            key={stat.label}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-[1.5px] px-3 py-1 font-mono text-xs"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-ink)',
              color: 'var(--text-primary)',
            }}
          >
            <strong className="tabular-nums">{stat.value}</strong>
            <span style={{ color: 'var(--text-muted)' }}>{stat.label}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
