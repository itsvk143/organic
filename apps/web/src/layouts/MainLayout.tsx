import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ChevronDown, FlaskConical, Menu, Monitor, Smartphone, X } from 'lucide-react';
import { webApi } from '../services/api';
import { BottomCategoryNavigation } from '../components/BottomCategoryNavigation';

const OTHER_NAV_ITEMS = [
  { to: '/reagents', label: 'Reagents (300)' },
  { to: '/mechanisms', label: 'Mechanisms' },
  { to: '/conversions', label: 'Conversions' },
] as const;

export function MainLayout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [desktopReactionsOpen, setDesktopReactionsOpen] = useState(false);
  const [mobileReactionsOpen, setMobileReactionsOpen] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [reactionCounts, setReactionCounts] = useState({ all: 86, syn: 12, anti: 10 });
  const isInsideMobilePreview = new URLSearchParams(location.search).get('mobilePreview') === '1';

  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    webApi
      .getReactions()
      .then((d) => {
        const syn = d.items.filter((r) => r.category === 'Syn-Addition Reagents').length;
        const anti = d.items.filter((r) => r.category === 'Anti-Addition Reagents').length;
        setReactionCounts({ all: d.items.length, syn, anti });
      })
      .catch(() => {
        // Keep fallback counts if offline before cache warms
      });
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDesktopReactionsOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen && !desktopReactionsOpen) return;

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
        setDesktopReactionsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setDesktopReactionsOpen(false);
        if (menuOpen) menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen, desktopReactionsOpen]);

  const isOnReactions = location.pathname.startsWith('/reactions');
  const activeCategory =
    location.pathname === '/reactions/syn-addition'
      ? 'syn_addition'
      : location.pathname === '/reactions/anti-addition'
        ? 'anti_addition'
        : new URLSearchParams(location.search).get('category');

  const reactionSubItems = [
    {
      to: '/reactions',
      label: `All Reactions (${reactionCounts.all})`,
      active: isOnReactions && activeCategory !== 'syn_addition' && activeCategory !== 'anti_addition',
    },
    {
      to: '/reactions/syn-addition',
      label: `Syn-Addition (${reactionCounts.syn})`,
      active: isOnReactions && activeCategory === 'syn_addition',
    },
    {
      to: '/reactions/anti-addition',
      label: `Anti-Addition (${reactionCounts.anti})`,
      active: isOnReactions && activeCategory === 'anti_addition',
    },
  ];

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      isActive ? 'bg-[#245BEA] text-white' : 'text-blue-100 hover:bg-blue-900/50'
    }`;

  const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-[#245BEA] text-white' : 'text-blue-100 hover:bg-blue-900/50'
    }`;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F3F6FC] text-[#17233D]">
      <header ref={headerRef} className="relative z-30 bg-[#122957] text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 md:px-6 md:py-3.5">
          <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <FlaskConical className="h-6 w-6 shrink-0 text-blue-300" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="truncate text-sm font-bold tracking-tight sm:text-base">
                  Organic Chemistry
                </span>
                <span className="shrink-0 rounded bg-blue-800 px-1.5 py-0.5 text-[10px] font-semibold text-blue-200 sm:px-2">
                  NEET &amp; JEE
                </span>
              </div>
              <p className="hidden truncate text-[11px] text-blue-200 sm:block">
                Reactions, Reagents &amp; Mechanisms
              </p>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1.5 md:flex">
            <NavLink to="/" end className={navClass}>
              Home
            </NavLink>

            <div className="relative">
              <button
                type="button"
                aria-expanded={desktopReactionsOpen}
                aria-controls="desktop-reactions-submenu"
                onClick={() => setDesktopReactionsOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  isOnReactions ? 'bg-blue-600 text-white' : 'text-blue-100 hover:bg-blue-900/50'
                }`}
              >
                Reactions
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    desktopReactionsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {desktopReactionsOpen && (
                <div
                  id="desktop-reactions-submenu"
                  role="menu"
                  className="absolute left-0 top-full mt-1.5 w-56 rounded-xl border border-blue-800 bg-[#0c1e47] p-1.5 shadow-xl"
                >
                  {reactionSubItems.map((sub) => (
                    <Link
                      key={sub.to}
                      to={sub.to}
                      role="menuitem"
                      onClick={() => setDesktopReactionsOpen(false)}
                      className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                        sub.active
                          ? 'bg-blue-600 text-white'
                          : 'text-blue-100 hover:bg-blue-900/60'
                      }`}
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {OTHER_NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass}>
                {item.label}
              </NavLink>
            ))}

            {!isInsideMobilePreview && (
              <button
                type="button"
                onClick={() => setMobilePreviewOpen((prev) => !prev)}
                aria-pressed={mobilePreviewOpen}
                title="Preview how this page looks on mobile (390×844)"
                className={`ml-2 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  mobilePreviewOpen
                    ? 'border-blue-400 bg-blue-600 text-white'
                    : 'border-blue-700/80 bg-blue-900/50 text-blue-100 hover:bg-blue-800/70'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Mobile</span>
              </button>
            )}
          </nav>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-blue-100 transition hover:bg-blue-900/60 focus:outline-none focus:ring-2 focus:ring-blue-400 md:hidden"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          aria-hidden={!menuOpen}
          className={`overflow-hidden border-t border-blue-900/70 bg-[#0c1e47] transition-all duration-200 ease-out md:hidden ${
            menuOpen ? 'max-h-[560px] opacity-100' : 'pointer-events-none max-h-0 border-t-0 opacity-0'
          }`}
        >
          <div className="space-y-1 px-4 py-3">
            <NavLink
              to="/"
              end
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              className={mobileNavClass}
            >
              Home
            </NavLink>

            <div>
              <button
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                aria-expanded={mobileReactionsOpen}
                aria-controls="mobile-reactions-submenu"
                onClick={() => setMobileReactionsOpen((prev) => !prev)}
                className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isOnReactions ? 'bg-blue-600 text-white' : 'text-blue-100 hover:bg-blue-900/50'
                }`}
              >
                <span>Reactions</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    mobileReactionsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {mobileReactionsOpen && (
                <div
                  id="mobile-reactions-submenu"
                  className="mt-1 space-y-1 border-l-2 border-blue-700/70 pl-3 ml-3"
                >
                  {reactionSubItems.map((sub) => (
                    <Link
                      key={sub.to}
                      to={sub.to}
                      tabIndex={menuOpen ? 0 : -1}
                      onClick={() => {
                        setMenuOpen(false);
                        setMobileReactionsOpen(false);
                      }}
                      className={`flex min-h-[44px] items-center rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        sub.active
                          ? 'bg-blue-600 text-white'
                          : 'text-blue-200 hover:bg-blue-900/50'
                      }`}
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {OTHER_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => setMenuOpen(false)}
                className={mobileNavClass}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 md:pb-8">
        {mobilePreviewOpen && !isInsideMobilePreview ? (
          <div className="flex flex-col items-center py-2">
            <div className="mb-4 flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm">
              <span className="text-xs font-semibold text-slate-700">
                Mobile Preview (390 × 844)
              </span>
              <button
                type="button"
                onClick={() => setMobilePreviewOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2557] px-3 py-1 text-xs font-semibold text-white hover:bg-blue-900"
              >
                <Monitor className="h-3.5 w-3.5" />
                Back to Desktop
              </button>
            </div>
            <div className="overflow-hidden rounded-[36px] border-[10px] border-slate-900 bg-slate-900 shadow-2xl">
              <div className="mx-auto mb-1.5 mt-1 h-1.5 w-20 rounded-full bg-slate-700" />
              <iframe
                title="Mobile View Preview"
                src={`${location.pathname}${location.search ? `${location.search}&mobilePreview=1` : '?mobilePreview=1'}`}
                className="h-[780px] w-[390px] rounded-[24px] bg-white"
              />
            </div>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
      <BottomCategoryNavigation />
    </div>
  );
}
