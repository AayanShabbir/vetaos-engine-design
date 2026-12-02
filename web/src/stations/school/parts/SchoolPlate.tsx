import styles from '../SchoolStation.module.css';

/** Background plate. Legacy schoolPlate() (domains.js:1701-1708); fill is a token class. */
export function SchoolPlate() {
  return (
    <svg
      className={`${styles.schoolPlate} school-plate`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      focusable="false"
    >
      <rect className={styles.schoolPlateRect} x={0} y={0} width={100} height={100} />
    </svg>
  );
}
