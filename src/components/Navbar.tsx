import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { AppView } from '../types/dairy';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({
  activeView,
  onNavigate,
  cartCount,
  onOpenCart,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (view: AppView, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAFBFD]/95 backdrop-blur-sm border-b border-[#E2E6ED]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('storefront', 'top')}
          className="font-display text-xl font-semibold tracking-tight text-[#141B24] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3F] rounded"
        >
          Oakhaven Dairy
        </button>

        {/* Zone 2: 4 single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#526071]"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'catalog')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3F] ${
              activeView === 'storefront'
                ? 'text-[#141B24] border-[#1B5E3F]'
                : 'border-transparent hover:text-[#141B24] hover:border-[#C6CFD9]'
            }`}
          >
            Catalog
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'subscriptions')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#141B24] hover:border-[#C6CFD9] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3F]"
          >
            Subscriptions
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'our-farm')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#141B24] hover:border-[#C6CFD9] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3F]"
          >
            Our Farm
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('ledger')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3F] ${
              activeView === 'ledger'
                ? 'text-[#141B24] border-[#1B5E3F]'
                : 'border-transparent hover:text-[#141B24] hover:border-[#C6CFD9]'
            }`}
          >
            Dairy Ledger
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1B5E3F] hover:bg-[#144830] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3F] min-h-[40px]"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
            <span className="tabular-nums">Milk Crate ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E2E6ED] text-[#141B24] hover:bg-[#F3F5F8] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E6ED] bg-white px-4 py-3 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'catalog')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#141B24] rounded-lg hover:bg-[#F3F5F8]"
          >
            Catalog
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'subscriptions')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#141B24] rounded-lg hover:bg-[#F3F5F8]"
          >
            Subscriptions
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'our-farm')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#141B24] rounded-lg hover:bg-[#F3F5F8]"
          >
            Our Farm
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('ledger')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#141B24] rounded-lg hover:bg-[#F3F5F8]"
          >
            Dairy Ledger
          </button>
        </div>
      )}
    </header>
  );
}
