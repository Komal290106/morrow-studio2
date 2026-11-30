import { TASKS, type Progress } from "@/lib/recovery-progress";

/** The three-task checklist. Done is shown with a mark AND the word DONE, never colour alone. */
export function RecoveryProgress({ progress, count }: { progress: Progress; count: number }) {
  const total = TASKS.length;
  return (
    <section className="ah-panel ah-progress" aria-labelledby="ah-progress-heading">
      <h2 id="ah-progress-heading" className="ah-bar">
        RECOVERY PROGRESS
      </h2>
      <ul className="ah-progress-list">
        {TASKS.map((task) => {
          const done = progress[task.id];
          return (
            <li key={task.id} data-done={done}>
              <span className="ah-progress-mark" aria-hidden="true">
                [{done ? "✓" : " "}]
              </span>
              <span>
                {task.label}
                <span className="ah-progress-state"> {done ? "— DONE" : "— TO DO"}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="ah-progress-count" role="status" aria-live="polite">
        {count} / {total} TASKS COMPLETE
      </p>
      <p className="ah-meter" aria-hidden="true">
        [{"█".repeat(count * 4)}
        {"░".repeat((total - count) * 4)}]
      </p>
    </section>
  );
}
