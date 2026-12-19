import type { ProjectRecord } from '../data/profile';

interface ProjectThumbnailProps {
  projectId: ProjectRecord['id'];
}

/**
 * Lightweight, theme-aware architecture diagrams rendered as crisp inline SVGs.
 * Strictly uses the portfolio's neutral / primary / secondary / status token palette.
 */
export function ProjectThumbnail({ projectId }: ProjectThumbnailProps) {
  return (
    <div
      className="relative overflow-hidden border-b-2"
      style={{
        backgroundColor: 'var(--thumb-bg)',
        borderColor: 'var(--border-ink)',
      }}
      aria-hidden="true"
    >
      {projectId === 'kairos' && (
        <svg viewBox="0 0 360 116" className="block h-[112px] w-full">
          {/* Subtle grid */}
          <path d="M0 38 H360 M0 76 H360 M90 0 V116 M180 0 V116 M270 0 V116" stroke="var(--border-divider)" strokeWidth="1" />
          {/* Flutter offline node */}
          <rect x="20" y="34" width="82" height="48" rx="4" fill="var(--thumb-node)" stroke="var(--thumb-line)" strokeWidth="2" />
          <text x="61" y="54" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">Hive Queue</text>
          <text x="61" y="70" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9">4 req types</text>
          {/* Arrow */}
          <line x1="102" y1="58" x2="136" y2="58" stroke="var(--thumb-line)" strokeWidth="2" />
          <polygon points="136,53 145,58 136,63" fill="var(--thumb-line)" />
          {/* API Gateway (Primary accent) */}
          <rect x="145" y="22" width="90" height="72" rx="4" fill="var(--accent-primary)" stroke="var(--thumb-line)" strokeWidth="2" />
          <text x="190" y="47" textAnchor="middle" fill="var(--accent-primary-ink)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">API Gateway</text>
          <text x="190" y="64" textAnchor="middle" fill="var(--accent-primary-ink)" fontFamily="var(--font-mono)" fontSize="9">JWT · RBAC</text>
          <text x="190" y="79" textAnchor="middle" fill="var(--accent-primary-ink)" fontFamily="var(--font-mono)" fontSize="9">Idempotent</text>
          {/* Arrow */}
          <line x1="235" y1="58" x2="263" y2="58" stroke="var(--thumb-line)" strokeWidth="2" />
          <polygon points="263,53 272,58 263,63" fill="var(--thumb-line)" />
          {/* MongoDB */}
          <rect x="272" y="34" width="68" height="48" rx="4" fill="var(--thumb-node)" stroke="var(--thumb-line)" strokeWidth="2" />
          <text x="306" y="54" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">MongoDB</text>
          <text x="306" y="70" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9">9 colls</text>
        </svg>
      )}

      {projectId === 'orderup' && (
        <svg viewBox="0 0 360 116" className="block h-[112px] w-full">
          <path d="M0 38 H360 M0 76 H360 M90 0 V116 M180 0 V116 M270 0 V116" stroke="var(--border-divider)" strokeWidth="1" />
          {/* Roles */}
          <rect x="18" y="20" width="76" height="32" rx="4" fill="var(--thumb-node)" stroke="var(--thumb-line)" strokeWidth="2" />
          <text x="56" y="40" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">Student</text>
          <rect x="18" y="64" width="76" height="32" rx="4" fill="var(--thumb-node)" stroke="var(--thumb-line)" strokeWidth="2" />
          <text x="56" y="84" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">Admin</text>
          {/* Lines */}
          <path d="M94 36 H118 V58 H134 M94 80 H118 V58" fill="none" stroke="var(--thumb-line)" strokeWidth="2" />
          {/* Center Socket.IO hub (Secondary lime) */}
          <rect x="134" y="28" width="94" height="60" rx="4" fill="var(--accent-secondary)" stroke="var(--thumb-line)" strokeWidth="2" />
          <text x="181" y="52" textAnchor="middle" fill="var(--accent-secondary-ink)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">Socket.IO</text>
          <text x="181" y="68" textAnchor="middle" fill="var(--accent-secondary-ink)" fontFamily="var(--font-mono)" fontSize="9">5 order states</text>
          <line x1="228" y1="58" x2="256" y2="58" stroke="var(--thumb-line)" strokeWidth="2" />
          <polygon points="256,53 265,58 256,63" fill="var(--thumb-line)" />
          {/* Razorpay + QR */}
          <rect x="265" y="22" width="76" height="32" rx="4" fill="var(--thumb-node)" stroke="var(--thumb-line)" strokeWidth="2" />
          <text x="303" y="42" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">Razorpay</text>
          <rect x="265" y="62" width="76" height="32" rx="4" fill="var(--thumb-node)" stroke="var(--thumb-line)" strokeWidth="2" />
          <text x="303" y="82" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">QR Verify</text>
          <line x1="242" y1="58" x2="242" y2="38" stroke="var(--thumb-line)" strokeWidth="2" />
          <line x1="242" y1="38" x2="265" y2="38" stroke="var(--thumb-line)" strokeWidth="2" />
          <line x1="242" y1="58" x2="242" y2="78" stroke="var(--thumb-line)" strokeWidth="2" />
          <line x1="242" y1="78" x2="265" y2="78" stroke="var(--thumb-line)" strokeWidth="2" />
        </svg>
      )}

      {projectId === 'ixia' && (
        <svg viewBox="0 0 360 116" className="block h-[112px] w-full">
          <path d="M0 38 H360 M0 76 H360 M90 0 V116 M180 0 V116 M270 0 V116" stroke="var(--border-divider)" strokeWidth="1" />
          {/* Terminal box */}
          <rect x="20" y="22" width="138" height="72" rx="4" fill="var(--thumb-node)" stroke="var(--thumb-line)" strokeWidth="2" />
          <rect x="20" y="22" width="138" height="18" rx="2" fill="var(--text-primary)" />
          <text x="30" y="34" fill="var(--bg-surface)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="600">ixia &gt;_ loop</text>
          <text x="30" y="57" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="9.5">$ plan → tool()</text>
          <text x="30" y="72" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9">filter: .env off</text>
          <text x="30" y="85" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9">abort: Signal OK</text>
          {/* Arrow */}
          <line x1="158" y1="58" x2="188" y2="58" stroke="var(--thumb-line)" strokeWidth="2" />
          <polygon points="188,53 197,58 188,63" fill="var(--thumb-line)" />
          {/* 12-package monorepo grid */}
          <rect x="197" y="22" width="143" height="72" rx="4" fill="var(--accent-secondary)" stroke="var(--thumb-line)" strokeWidth="2" />
          <text x="268" y="42" textAnchor="middle" fill="var(--accent-secondary-ink)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">12-pkg monorepo</text>
          {[0, 1, 2, 3].map((c) =>
            [0, 1].map((r) => (
              <rect
                key={`${c}-${r}`}
                x={211 + c * 30}
                y={50 + r * 18}
                width="24"
                height="13"
                rx="2"
                fill="var(--thumb-node)"
                stroke="var(--thumb-line)"
                strokeWidth="1.5"
              />
            ))
          )}
        </svg>
      )}

      {projectId === 'irys' && (
        <svg viewBox="0 0 360 116" className="block h-[112px] w-full">
          <path d="M0 38 H360 M0 76 H360 M90 0 V116 M180 0 V116 M270 0 V116" stroke="var(--border-divider)" strokeWidth="1" />
          {/* Device A */}
          <rect x="26" y="24" width="66" height="68" rx="6" fill="var(--thumb-node)" stroke="var(--thumb-line)" strokeWidth="2" />
          <text x="59" y="54" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">Node A</text>
          <text x="59" y="69" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="8.5">Room DB</text>
          {/* BLE Wave dashed */}
          <line x1="92" y1="58" x2="140" y2="58" stroke="var(--thumb-line)" strokeWidth="2" strokeDasharray="5 4" />
          {/* GATT badge (Primary accent) */}
          <rect x="140" y="34" width="80" height="48" rx="24" fill="var(--accent-primary)" stroke="var(--thumb-line)" strokeWidth="2" />
          <text x="180" y="55" textAnchor="middle" fill="var(--accent-primary-ink)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">BLE GATT</text>
          <text x="180" y="69" textAnchor="middle" fill="var(--accent-primary-ink)" fontFamily="var(--font-mono)" fontSize="8.5">4 chars · TTL</text>
          {/* BLE Wave dashed */}
          <line x1="220" y1="58" x2="268" y2="58" stroke="var(--thumb-line)" strokeWidth="2" strokeDasharray="5 4" />
          {/* Device B */}
          <rect x="268" y="24" width="66" height="68" rx="6" fill="var(--thumb-node)" stroke="var(--thumb-line)" strokeWidth="2" />
          <text x="301" y="54" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">Node B</text>
          <text x="301" y="69" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="8.5">24h TTL</text>
        </svg>
      )}
    </div>
  );
}
