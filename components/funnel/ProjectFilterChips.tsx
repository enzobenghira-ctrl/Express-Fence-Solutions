"use client";

import { useState } from "react";

export interface Chip {
  id: string;
  label: string;
}

/**
 * Filter chips for /projects (brief §7). The cards stay server-rendered; this only sets
 * data-filter on the grid, and CSS (.efs-proj-grid) hides the cards outside that category.
 */
export default function ProjectFilterChips({ chips, gridId }: { chips: Chip[]; gridId: string }) {
  const [active, setActive] = useState("all");
  return (
    <div className="efs-chips" role="group" aria-label="Filter projects">
      {chips.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={active === c.id}
          onClick={() => {
            setActive(c.id);
            const grid = document.getElementById(gridId);
            if (grid) grid.dataset.filter = c.id;
          }}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}
