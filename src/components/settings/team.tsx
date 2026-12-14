"use client";

import { useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, ICON, ICON_14, Select, StatusChip } from "@/components/ui";
import { Avatar } from "@/components/pipeline/bits";
import { pillSelect } from "@/components/library/soft";
import { Section, tableWrap, thCls, trCls } from "./section";

type Role = "Owner" | "Admin" | "Editor" | "Viewer";
const ROLES: Role[] = ["Owner", "Admin", "Editor", "Viewer"];
const ROLE_OPTIONS = ROLES.slice(1).map((r) => ({ value: r, label: r }));

const members: { name: string; email: string; role: Role; last: string; status: "Active" | "Invited" }[] = [
  { name: "Rosa Martinez", email: "rmartinez@delmarmechanical.example", role: "Owner", last: "Today, 7:44 AM", status: "Active" },
  { name: "James Tran", email: "jtran@delmarmechanical.example", role: "Admin", last: "Today, 6:58 AM", status: "Active" },
  { name: "Dana Kowalski", email: "dkowalski@delmarmechanical.example", role: "Editor", last: "Dec 4, 3:12 PM", status: "Active" },
  { name: "Priya Raman", email: "praman@delmarmechanical.example", role: "Editor", last: "Dec 2, 9:30 AM", status: "Active" },
  { name: "Owen Becker", email: "obecker@delmarmechanical.example", role: "Viewer", last: "Not yet", status: "Invited" },
];

const perms: { cap: string; roles: Record<Role, boolean> }[] = [
  { cap: "View opportunities and pipeline", roles: { Owner: true, Admin: true, Editor: true, Viewer: true } },
  { cap: "Move pursuits, write proposals", roles: { Owner: true, Admin: true, Editor: true, Viewer: false } },
  { cap: "Create alert rules", roles: { Owner: true, Admin: true, Editor: true, Viewer: false } },
  { cap: "Invite members, edit company profile", roles: { Owner: true, Admin: true, Editor: false, Viewer: false } },
  { cap: "Billing and deleting the workspace", roles: { Owner: true, Admin: false, Editor: false, Viewer: false } },
];

export function TeamRoles() {
  const [list, setList] = useState(members);
  const changed = JSON.stringify(list) !== JSON.stringify(members);
  return (
    <div className="space-y-4 md:space-y-6">
      <Section
        id="team-members"
        title="Members"
        helper={<><span className="type-num">5</span> of <span className="type-num">5</span> seats used on the Capture plan. Remove a member or move to the Team plan (15 seats) to invite more.</>}
        actions={
          <Button variant="primary" size="sm" disabled leftIcon={<Plus {...ICON} aria-hidden />}>
            Invite member
          </Button>
        }
        flush
        footer={
          <div className="flex items-center justify-between gap-3">
            <span className="type-caption text-text-3" aria-live="polite">{changed ? "Role changes apply immediately." : "Roles match the saved setup."}</span>
            <Button variant="ghost" size="sm" disabled={!changed} onClick={() => setList(members)}>
              Reset to saved roles
            </Button>
          </div>
        }
      >
        <div className={tableWrap}>
          <table className="w-full table-fixed text-left">
            <caption className="sr-only-ui">Team members</caption>
            <thead>
              <tr>
                <th scope="col" className={thCls}>Member</th>
                <th scope="col" className={cn(thCls, "w-[136px] sm:w-[150px]")}>Role</th>
                <th scope="col" className={cn(thCls, "hidden w-[150px] sm:table-cell")}>Last active</th>
                <th scope="col" className={cn(thCls, "hidden w-[100px] sm:table-cell")}>Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((m, i) => (
                <tr key={m.email} className={trCls}>
                  <td className="py-2.5 pr-3 pl-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={m.name} size={32} className="max-sm:hidden" />
                      <div className="min-w-0">
                        <p className="type-body-s truncate font-semibold text-heading">
                          {m.name}
                          {m.status === "Invited" && <span className="type-caption ml-1.5 font-semibold text-chip-warning-fg sm:hidden">Invited</span>}
                        </p>
                        <p className="type-caption truncate text-text-3">{m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3">
                    {m.role === "Owner" ? (
                      <span className="type-body-s pl-2.5 text-text-2">Owner</span>
                    ) : (
                      <Select
                        size="sm"
                        aria-label={`Role for ${m.name}`}
                        options={ROLE_OPTIONS}
                        value={m.role}
                        onChange={(r) => setList(list.map((x, j) => (j === i ? { ...x, role: r as Role } : x)))}
                        className={cn("w-[128px]", pillSelect)}
                      />
                    )}
                  </td>
                  <td className="type-num-s hidden px-3 text-text-2 sm:table-cell">{m.last}</td>
                  <td className="hidden px-3 sm:table-cell">
                    {m.status === "Active" ? <StatusChip tone="success">Active</StatusChip> : <StatusChip tone="warning">Invited</StatusChip>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="team-roles" title="What each role can do" helper="Owners can change roles. Viewers never see billing." flush>
        <div className={tableWrap} role="region" aria-label="Role permissions" tabIndex={0}>
          <table className="w-full min-w-[520px] text-left">
            <caption className="sr-only-ui">Role permissions</caption>
            <thead>
              <tr>
                <th scope="col" className={thCls}>Capability</th>
                {ROLES.map((r) => (
                  <th key={r} scope="col" className={cn(thCls, "w-[80px] text-center")}>{r}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {perms.map((p) => (
                <tr key={p.cap} className={cn(trCls, "h-11")}>
                  <th scope="row" className="type-body-s pr-3 pl-3 text-left font-normal text-text-1">{p.cap}</th>
                  {ROLES.map((r) => (
                    <td key={r} className="text-center">
                      {p.roles[r] ? (
                        <Check {...ICON_14} className="inline text-success" role="img" aria-label="Yes" />
                      ) : (
                        <Minus {...ICON_14} className="inline text-text-3" role="img" aria-label="No" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
