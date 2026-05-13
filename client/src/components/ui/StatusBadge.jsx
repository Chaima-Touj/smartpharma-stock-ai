import { statusConfig } from '../../utils/helpers';

export default function StatusBadge({ status }) {
  const cfg = statusConfig[status] || statusConfig.healthy;
  return (
    <span className={cfg.bg}>
      <span className={`inline-block w-1.5 h-1.5 rounded-full ${cfg.dot} mr-1.5`} />
      {cfg.label}
    </span>
  );
}
