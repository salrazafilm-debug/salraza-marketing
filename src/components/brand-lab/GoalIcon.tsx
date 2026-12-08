type GoalIconProps = { goal: string };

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
      {goal.startsWith("Launch") ? (
        <>
          <path d="M14 5c2.4-2.4 6-2 6-2s.4 3.6-2 6l-7 7-4-4 7-7Z" />
          <circle cx="16" cy="7" r="1.5" />
          <path d="m9 10-5 1-2 4 5-1m7-1-1 5-4 2 1-5M6 17c-2 0-3 2-3 4 2 0 4-1 4-3" />
        </>
      ) : goal.startsWith("Refresh") ? (
        <>
          <path d="M20 9a8 8 0 0 0-14-3L3 9m0-5v5h5M4 15a8 8 0 0 0 14 3l3-3m0 5v-5h-5" />
        </>
      ) : goal.startsWith("Reach") ? (
        <>
          <path d="M3 20h18M6 16v-3m6 3V9m6 7V5M4 9l6-5 5 2 6-4m-4 0h4v4" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="9" />
          <ellipse cx="12" cy="12" rx="4" ry="9" />
          <path d="M3 12h18M5 6.5c4 2 10 2 14 0M5 17.5c4-2 10-2 14 0" />
        </>
      )}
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
