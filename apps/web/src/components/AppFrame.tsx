import { SideNav, SideNavItem } from "@astryxdesign/core/SideNav";
import { Link, Outlet, useLocation } from "@tanstack/react-router";
import type { ComponentProps } from "react";
import { FolderIcon, PlusIcon, SettingsIcon } from "./icons";

const ITEMS = [
  { label: "Tạo mới", href: "/", icon: PlusIcon },
  { label: "Dự án", href: "/projects", icon: FolderIcon },
  { label: "Cài đặt", href: "/settings", icon: SettingsIcon },
];

export function AppFrame() {
  const { pathname } = useLocation();
  const isSelected = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return (
    <div style={{ display: "flex", height: "100dvh" }}>
      <SideNav collapsible={{ defaultIsCollapsed: true, buttonLabel: "Mở rộng hoặc thu gọn menu" }} aria-label="Menu chính">
        {ITEMS.map(({ label, href, icon }) => (
          <SideNavItem key={href} as={RouterLink} label={label} href={href} icon={icon} isSelected={isSelected(href)} />
        ))}
      </SideNav>
      <main style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
        <Outlet />
      </main>
    </div>
  );
}

/** Lets an Astryx link change the page without a reload. */
function RouterLink({ href = "/", ...props }: ComponentProps<"a">) {
  // The types of both libraries disagree on whether optional props may be undefined.
  return <Link to={href} {...(props as object)} />;
}
