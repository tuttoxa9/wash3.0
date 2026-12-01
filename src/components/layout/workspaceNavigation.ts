import {
  CalendarDays,
  CarFront,
  ChartNoAxesColumn,
  ClipboardList,
  Layers,
  LayoutDashboard,
  Settings,
  TriangleAlert,
  UsersRound,
  WalletCards,
} from "lucide-react";

const wash = [
  { to: "/wash", label: "Смена", icon: LayoutDashboard },
  { to: "/wash/records", label: "Записи", icon: ClipboardList },
  { to: "/wash/reports", label: "Отчёты", icon: ChartNoAxesColumn },
  { to: "/wash/payouts", label: "Выплаты", icon: WalletCards },
  { to: "/wash/services", label: "Услуги", icon: Layers },
  { to: "/wash/settings", label: "Настройки", icon: Settings },
];

const okleyka = [
  { to: "/okleyka", label: "Смена", icon: LayoutDashboard },
  { to: "/okleyka/orders", label: "Заказы", icon: ClipboardList },
  { to: "/okleyka/appointments", label: "Календарь", icon: CalendarDays },
  { to: "/okleyka/reports", label: "Отчёты", icon: ChartNoAxesColumn },
  { to: "/okleyka/payouts", label: "Выплаты", icon: WalletCards },
  { to: "/okleyka/unpaid", label: "Неоплаченные", icon: TriangleAlert },
  { to: "/okleyka/settings", label: "Настройки", icon: Settings },
];

export const workspaces = {
  wash: { to: "/wash", label: "Мойка", icon: CarFront, links: wash },
  okleyka: { to: "/okleyka", label: "Оклейка", icon: Layers, links: okleyka },
  crm: { to: "/crm", label: "CRM", icon: UsersRound, links: [] },
};

export type Workspace = keyof typeof workspaces;
