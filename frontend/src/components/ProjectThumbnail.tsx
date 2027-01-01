import type { ProjectRecord } from '../data/profile';

interface ProjectThumbnailProps {
  projectId: ProjectRecord['id'];
}

const ART_MAP: Record<
  ProjectRecord['id'],
  { src: string; episode: string; accent: string; alt: string }
> = {
  kairos: {
    src: '/art/project-kairos.jpg',
    episode: 'EP 01',
    accent: '#38BDF8',
    alt: 'Anime illustration of an offline ocean radar command tablet beaming telemetry to a satellite',
  },
  orderup: {
    src: '/art/project-orderup.jpg',
    episode: 'EP 02',
    accent: '#FFD166',
    alt: 'Anime illustration of a glowing night-market campus pickup counter with QR scan rings',
  },
  ixia: {
    src: '/art/project-ixia.jpg',
    episode: 'EP 03',
    accent: '#7CFF6B',
    alt: 'Anime illustration of a terminal AI core orchestrating 12 modular orbiting glass cubes',
  },
  irys: {
    src: '/art/project-irys.jpg',
    episode: 'EP 04',
    accent: '#8B5CF6',
    alt: 'Anime illustration of two rugged beacons exchanging Bluetooth radio wave arcs across misty ridges',
  },
};

export function ProjectThumbnail({ projectId }: ProjectThumbnailProps) {
  const art = ART_MAP[projectId];

  return (
    <div
      className="relative overflow-hidden border-b"
      style={{
        backgroundColor: '#0A0D14',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <img
        src={art.src}
        alt={art.alt}
        width={1280}
        height={720}
        loading="lazy"
        decoding="async"
        className="aspect-[16/9] w-full object-cover transition-transform duration-500 ease-out group-hover/thumb:scale-[1.03]"
      />

      {/* Subtle bottom vignette so text/cards merge seamlessly into #111622 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, rgba(17, 22, 34, 0.85) 0%, rgba(17, 22, 34, 0.12) 45%, transparent 100%)',
        }}
      />

      {/* Crisp Episode Pill (Higgsfield HONOR framing) */}
      <div
        className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-bold tracking-wider backdrop-blur-md"
        style={{
          backgroundColor: 'rgba(10, 13, 20, 0.78)',
          borderColor: 'rgba(255, 255, 255, 0.16)',
          color: '#F4F7F5',
        }}
      >
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: art.accent }}
          aria-hidden="true"
        />
        <span>{art.episode}</span>
      </div>
    </div>
  );
}
