import * as Menu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronsUpDown } from "lucide-react";
import { Link } from "react-router-dom";
import { type Workspace, workspaces } from "./workspaceNavigation";

export default function WorkspaceSwitcher({ workspace }: { workspace: Workspace }) {
  const { label, icon: Icon } = workspaces[workspace];

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild>
        <button type="button" className="workspace-switcher" aria-label={`Разделы Detail Lab, сейчас ${label}`}>
          <Icon size={17} aria-hidden="true" />
          <span>{label}</span>
          <ChevronsUpDown size={14} aria-hidden="true" />
        </button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content className="workspace-switcher-menu" align="start" sideOffset={7}>
          {Object.entries(workspaces).map(([key, { to, label, icon: ItemIcon }]) => (
            <Menu.Item key={key} asChild>
              <Link to={to} className="workspace-switcher-item" aria-current={key === workspace ? "page" : undefined}>
                <ItemIcon size={17} aria-hidden="true" />
                <span>{label}</span>
                {key === workspace && <Check size={16} aria-hidden="true" />}
              </Link>
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
