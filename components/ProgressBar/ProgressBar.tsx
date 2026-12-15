import css from "./ProgressBar.module.css";

interface ProgressBarProps {
  current: number;
  total: number;
  type?: string;
}

export default function ProgressBar({
  current,
  total,
  type = "main",
}: ProgressBarProps) {
  const percent = total > 0 ? Math.min((current / total) * 100, 100) : 0;

  return (
    <div className={css.track}>
      <div
        className={`${css.fill} ${type}`}
        style={{ width: `${percent}%`, background: `var(--goal-${type})` }}
      ></div>
    </div>
  );
}
