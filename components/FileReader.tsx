import type { Ref } from "react";
import type { RecoveryFile } from "@/lib/files";

/**
 * Reader pane. Shows a file, an access-denied notice for a locked file,
 * or a short prompt when nothing is open. Locked content is never passed in.
 */
export function FileReader({
  file,
  locked,
  onClose,
  onRunLastCommand,
  readerRef,
}: {
  file: RecoveryFile | null;
  locked: boolean;
  onClose: () => void;
  onRunLastCommand: () => void;
  readerRef?: Ref<HTMLElement>;
}) {
  const isLastSession = file?.name === "LAST_SESSION.TXT";

  return (
    <section
      className="ah-panel ah-reader"
      aria-labelledby="ah-reader-heading"
      tabIndex={-1}
      ref={readerRef}
    >
      <h2 id="ah-reader-heading" className="ah-bar ah-bar--split">
        <span>{file ? `READING: ${file.name}` : "READER"}</span>
        {file && (
          <button
            type="button"
            className="ah-bar-btn"
            onClick={onClose}
            aria-label={`Close ${file.name}`}
          >
            [ CLOSE ]
          </button>
        )}
      </h2>

      {!file && (
        <div className="ah-reader-body">
          <p>NO FILE OPEN.</p>
          <p className="ah-dim">
            Pick a file from the directory and press ENTER, or just click it.
            Somebody left notes behind.
          </p>
        </div>
      )}

      {file && locked && (
        <div className="ah-reader-body" role="alert">
          <p className="ah-denied">[LOCK] ACCESS DENIED</p>
          <p>{file.name} has the read-only attribute set.</p>
          <p className="ah-dim">
            Its owner was in the middle of changing that. Somebody left a
            half-typed command behind.
          </p>
          <p>
            <button type="button" className="ah-btn" onClick={onClose}>
              [ BACK TO DIRECTORY ]
            </button>
          </p>
        </div>
      )}

      {file && !locked && (
        <div className="ah-reader-body">
          <pre className="ah-pre" tabIndex={0} aria-label={`Contents of ${file.name}`}>
            {file.content}
            {isLastSession && <span className="ah-cursor" aria-hidden="true" />}
          </pre>
          <div className="ah-actions">
            {isLastSession && (
              <button type="button" className="ah-btn ah-btn--hot" onClick={onRunLastCommand}>
                [ RUN LAST COMMAND ]
              </button>
            )}
            <button type="button" className="ah-btn" onClick={onClose}>
              [ BACK TO DIRECTORY ]
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
