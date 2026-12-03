import type { FormEvent } from 'react';
import { canonicalHarnessName } from '../../../../data/harnesses';
import { commMessages, resolveHarness, useEngineMap } from '../../../../data/engineMapStore';
import styles from '../EngineMapView.module.css';

export function HarnessCommDock() {
  const map = useEngineMap();
  const harness = resolveHarness(map.selectedHarnessId, map.overrides);
  const unavailable = harness.cluster === 'unavailable';
  const name = canonicalHarnessName(harness.name);
  const messages = unavailable ? [] : commMessages(harness.id, map.commLog);
  const lastHarness = messages.reduce((acc, message, index) => (message.role === 'harness' ? index : acc), -1);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (unavailable) return;
    const input = event.currentTarget.elements.namedItem('harness-comm-input');
    if (!(input instanceof HTMLInputElement)) return;
    const value = input.value;
    if (!value.trim()) return;
    input.value = '';
    map.sendComm(value);
  };

  return (
    <div className={styles.bottomCluster}>
      <section
        id="harness-comm-dock"
        className={styles.commDock}
        data-harness={harness.id}
        aria-label="Active harness communication channel"
      >
        <div id="harness-comm-stream" className={styles.commStream} role="log" aria-live="polite" aria-label="Active harness transcript">
          {unavailable ? <p className={styles.commLine}>Unavailable harness: no live channel.</p> : null}
          {messages.map((message, index) => (
            <div
              key={`${message.time}-${index}-${message.text.slice(0, 12)}`}
              className={`${styles.commLine} ${message.role === 'user' ? styles.isUser : styles.isHarness}`}
            >
              <span className={styles.commSender}>
                {message.role === 'harness' && index === lastHarness ? (
                  <>
                    <img
                      className={styles.commOrb}
                      src={harness.orb}
                      alt=""
                      width={14}
                      height={14}
                    />
                    <span>{` ${canonicalHarnessName(message.sender)}`}</span>
                  </>
                ) : (
                  message.role === 'harness' ? canonicalHarnessName(message.sender) : message.sender
                )}
              </span>
              <span className={styles.commText}>{message.text}</span>
              <span className={styles.commTime}>{message.time}</span>
            </div>
          ))}
        </div>
        <form id="harness-comm-bar" className={styles.commBar} autoComplete="off" onSubmit={onSubmit}>
          <span id="harness-comm-target" className={styles.commTarget}>
            <img
              id="harness-comm-orb"
              className={styles.commTargetOrb}
              src={harness.orb}
              alt=""
              width={16}
              height={16}
            />
            <span id="harness-comm-target-name">{name}</span>
            <span id="harness-comm-target-mode" className={styles.commMode}>
              {harness.cluster === 'local' ? 'Local' : 'Direct'}
            </span>
          </span>
          <label className="sr-only" htmlFor="harness-comm-input">
            Message active harness
          </label>
          <input
            id="harness-comm-input"
            name="harness-comm-input"
            className={styles.commInput}
            type="text"
            placeholder={`Message ${name}…`}
            autoComplete="off"
          />
          <button id="btn-harness-comm-send" className={`${styles.actionBtn} ${styles.isPrimary} ${styles.commSend}`} type="submit">
            Send
          </button>
        </form>
      </section>
    </div>
  );
}
