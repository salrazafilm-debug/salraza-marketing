type GoalIconProps = { goal: string };

export function passportGoals(stage: string) {
  const legacy: Record<string, string> = {
    Refresh: "Refresh my look",
    Launch: "Launch something new",
    Grow: "Reach more people",
    Explore: "Explore possibilities",
    "Just exploring": "Explore possibilities",
  };
  return [
    ...new Set(
      stage
        .split(" + ")
        .filter(Boolean)
        .map((goal) => legacy[goal] || goal),
    ),
  ];
}

// The same vector artwork is used in the form, summary and 3D page texture.
export function goalPaths(goal: string): string[] {
  if (goal.startsWith("Launch"))
    return [
      "M14 5c2.4-2.4 6-2 6-2s.4 3.6-2 6l-7 7-4-4 7-7Z",
      "M17.5 7a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0",
      "m9 10-5 1-2 4 5-1m7-1-1 5-4 2 1-5M6 17c-2 0-3 2-3 4 2 0 4-1 4-3",
    ];
  if (goal.startsWith("Refresh"))
    return [
      "M20 9a8 8 0 0 0-14-3L3 9m0-5v5h5M4 15a8 8 0 0 0 14 3l3-3m0 5v-5h-5",
    ];
  if (goal.startsWith("Reach"))
    return ["M3 20h18M6 16v-3m6 3V9m6 7V5M4 9l6-5 5 2 6-4m-4 0h4v4"];
  return [
    "M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0",
    "M16 12a4 9 0 1 0-8 0 4 9 0 0 0 8 0",
    "M3 12h18M5 6.5c4 2 10 2 14 0M5 17.5c4-2 10-2 14 0",
  ];
}

export function GoalIcon({ goal }: GoalIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {goalPaths(goal).map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

export function PassportChoice({ value }: { value: string }) {
  return (
    <span className="passport-choice-list">
      {value.split(" + ").map((item) => (
        <span
          key={item}
          className={`passport-choice choice-${item.toLowerCase().replace(/[^a-z]+/g, "-")}`}
        >
          {item}
        </span>
      ))}
    </span>
  );
}
