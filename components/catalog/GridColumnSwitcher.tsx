"use client";

import { useGridColumns, type GridColumns } from "@/components/catalog/catalogPrefs";
import { FeatherGrid } from "@/components/ui/appIcons";

const OPTIONS: GridColumns[] = [2, 3, 4];

/** The app's 2 / 3 / 4 column toggle (wider screens show more columns for each choice). */
export function GridColumnSwitcher() {
  const [value, setValue] = useGridColumns();
  return (
    <div role="toolbar" aria-label="Columns" className="flex shrink-0 items-center gap-0.5 rounded-[10px] bg-[#F3F4F6] p-[3px]">
      {OPTIONS.map((cols) => {
        const active = value === cols;
        return (
          <button
            key={cols}
            type="button"
            onClick={() => setValue(cols)}
            aria-pressed={active}
            aria-label={`${cols} column layout`}
            className={`flex items-center gap-[3px] rounded-lg px-2 py-1.5 text-[11px] font-bold ${
              active ? "bg-primary text-white" : "text-[#6B7280] hover:bg-white"
            }`}
          >
            <FeatherGrid size={cols === 2 ? 14 : cols === 3 ? 13 : 12} />
            {cols}
          </button>
        );
      })}
    </div>
  );
}
