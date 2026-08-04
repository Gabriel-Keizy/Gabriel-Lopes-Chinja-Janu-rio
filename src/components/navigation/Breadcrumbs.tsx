import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate: (path: string) => void;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, onNavigate }) => {
  return (
    <nav className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 py-2 overflow-x-auto whitespace-nowrap scrollbar-none">
      <button
        onClick={() => onNavigate('/')}
        className="flex items-center gap-1 hover:text-[#FF6B00] transition-colors font-semibold"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Início</span>
      </button>

      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            {isLast || !item.path ? (
              <span className="font-bold text-slate-900 dark:text-white truncate max-w-[200px]">
                {item.label}
              </span>
            ) : (
              <button
                onClick={() => item.path && onNavigate(item.path)}
                className="hover:text-[#FF6B00] font-semibold transition-colors truncate max-w-[150px]"
              >
                {item.label}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
