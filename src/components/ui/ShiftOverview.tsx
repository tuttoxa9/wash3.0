import { CarFront, ChartNoAxesColumn, WalletCards } from "lucide-react";
import type { ReactNode } from "react";

const amount = new Intl.NumberFormat("ru-BY", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function ShiftOverview({
  dateControl,
  cashClosed,
  revenue,
  drawerCash,
  workCount,
  workLabel = "Услуг за день",
  children,
}: {
  dateControl: ReactNode;
  cashClosed?: boolean;
  revenue?: number;
  drawerCash?: number;
  workCount?: number;
  workLabel?: string;
  children: ReactNode;
}) {
  const metrics = [
    { label: "Выручка за день", value: revenue, icon: ChartNoAxesColumn, money: true },
    { label: "Наличные в кассе", value: drawerCash, icon: WalletCards, money: true },
    { label: workLabel, value: workCount, icon: CarFront, money: false },
  ];

  return (
    <section className="shift-overview" aria-labelledby="shift-heading">
      <div className="shift-heading">
        <div>
          <h1 className="surface-heading" id="shift-heading">Рабочая смена</h1>
          <div className="shift-context">
            {dateControl}
            {cashClosed !== undefined && (
              <span className="shift-status" data-open={!cashClosed}>Касса {cashClosed ? "закрыта" : "открыта"}</span>
            )}
          </div>
        </div>
        <div className="shift-actions">{children}</div>
      </div>
      <dl className="shift-metrics">
        {metrics.map(({ label, value, icon: Icon, money }) => (
          <div key={label} className="surface-panel shift-metric">
            <span className="shift-metric-icon"><Icon size={16} aria-hidden="true" /></span>
            <dt className="shift-metric-label">{label}</dt>
            <dd className="shift-metric-value">{value === undefined ? "—" : money ? amount.format(value) : value}</dd>
            {money && <dd className="shift-metric-unit">BYN</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}

export function RecentShiftWork({ records, onViewAll }: {
  records: Array<{ id: string; carInfo: string; service: string; time: string; price: number }>;
  onViewAll: () => void;
}) {
  return (
    <section className="surface-panel shift-journal" aria-labelledby="shift-journal-heading">
      <div className="shift-journal-header">
        <h2 className="font-semibold" id="shift-journal-heading">Журнал смены</h2>
        <button type="button" onClick={onViewAll} className="shift-journal-link">Все услуги</button>
      </div>
      {records.length === 0 ? (
        <p className="px-4 py-5 text-sm text-muted-foreground">В смене пока нет услуг</p>
      ) : (
        <ul className="divide-y divide-border px-4">
          {records.map((record) => (
            <li key={record.id} className="shift-journal-row">
              <span className="text-xs tabular-nums text-muted-foreground">{record.time}</span>
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold">{record.carInfo}</p>
                <p className="break-words text-xs text-muted-foreground">{record.service}</p>
              </div>
              <span className="whitespace-nowrap text-sm tabular-nums font-semibold">{amount.format(record.price)} <small>BYN</small></span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
