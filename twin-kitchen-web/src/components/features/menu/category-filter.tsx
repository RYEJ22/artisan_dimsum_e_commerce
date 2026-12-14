"use client";

import type { ReactElement } from "react";
import {
  MENU_CATEGORIES,
  type MenuCategoryId,
} from "@/components/features/home/home-content";

export interface CategoryFilterProps {
  readonly activeCategory: MenuCategoryId;
  readonly onSelect: (category: MenuCategoryId) => void;
}

export function CategoryFilter({
  activeCategory,
  onSelect,
}: CategoryFilterProps): ReactElement {
  return (
    <div
      role="tablist"
      aria-label="Filter kategori menu"
      className="flex items-center gap-2 overflow-x-auto pb-1"
    >
      {MENU_CATEGORIES.map((category) => {
        const isActive = category.id === activeCategory;
        return (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(category.id)}
            className={`shrink-0 min-h-11 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
              isActive
                ? "bg-ink text-surface ink-outline"
                : "bg-surface text-ink border border-border hover:border-ink hover:bg-surface-low"
            }`}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
