import { Link, useLocation } from 'react-router-dom';
import { FlaskConical, GitBranch, GitCompareArrows, TestTube2 } from 'lucide-react';

const CATEGORIES = [
  { id: 'reactions', label: 'Reactions', to: '/reactions', icon: FlaskConical },
  { id: 'reagents', label: 'Reagents', to: '/reagents', icon: TestTube2 },
  { id: 'conversions', label: 'Conversions', to: '/conversions', icon: GitCompareArrows },
  { id: 'mechanisms', label: 'Mechanisms', to: '/mechanisms', icon: GitBranch },
] as const;

export function BottomCategoryNavigation() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Bottom category navigation"
      data-testid="bottom-category-navigation"
      className="bottom-category-navigation md:hidden"
    >
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isActive = pathname.startsWith(cat.to);
        return (
          <Link
            key={cat.id}
            to={cat.to}
            aria-current={isActive ? 'page' : undefined}
            className={`bottom-category-item${isActive ? ' active' : ''}`}
          >
            <span
              className={`rounded-full px-3 py-0.5 transition ${
                isActive ? 'bg-blue-600/10' : ''
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <span className="truncate">{cat.label}</span>
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                isActive ? 'bg-[#2563EB]' : 'bg-transparent'
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );
}
