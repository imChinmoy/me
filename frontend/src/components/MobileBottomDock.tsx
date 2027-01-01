import { PORTAL_TABS, type PortalView } from './TopBar';
import { GlideTabs } from './ui/TactileUI';

interface MobileBottomDockProps {
  activeView: PortalView;
  onSelectView: (view: PortalView) => void;
}

export function MobileBottomDock({ activeView, onSelectView }: MobileBottomDockProps) {
  const items = PORTAL_TABS.map((t) => ({
    id: t.id,
    label: t.shortLabel,
    icon: t.icon,
  }));

  return (
    <div className="fixed bottom-3 left-1/2 z-50 w-[calc(100%-1rem)] max-w-[420px] -translate-x-1/2 lg:hidden">
      <GlideTabs
        items={items}
        value={activeView}
        onChange={onSelectView}
        ariaLabel="Mobile portal navigation"
        role="navigation"
        fullWidthOnMobile
        stackLabels
        className="w-full backdrop-blur-xl"
      />
    </div>
  );
}
