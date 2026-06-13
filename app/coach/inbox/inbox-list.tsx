"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Avatar, SearchBar, SegmentedTabs } from "@/components/ui";

export interface InboxThread {
  id: string;
  clientId: string;
  clientName: string;
  lastMessage: string;
  lastFromMe: boolean;
  time: string;
  unread: number;
  pinned: boolean;
  checkin: boolean;
}

type FilterId = "all" | "unread" | "checkin" | "pinned";

const tabs: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "checkin", label: "Check-ins" },
  { id: "pinned", label: "Pinned" }
];

export function InboxList({ items }: { items: InboxThread[] }) {
  const [filter, setFilter] = useState<FilterId>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((t) => {
      if (q) {
        const name = t.clientName.toLowerCase();
        if (!name.includes(q) && !t.lastMessage.toLowerCase().includes(q)) return false;
      }
      switch (filter) {
        case "unread":
          return t.unread > 0;
        case "checkin":
          return t.checkin;
        case "pinned":
          return t.pinned;
        default:
          return true;
      }
    });
  }, [items, filter, query]);

  return (
    <>
      <div style={{ padding: "0 16px 10px" }}>
        <SearchBar placeholder="Search" value={query} onChange={setQuery} />
      </div>

      <div style={{ padding: "0 16px 14px" }}>
        <SegmentedTabs<FilterId> tabs={tabs} active={filter} onChange={setFilter} size="sm" />
      </div>

      {filtered.length === 0 ? (
        <div style={{ padding: "0 20px" }}>
          <div
            className="card"
            style={{
              textAlign: "center",
              padding: "28px 20px",
              fontSize: 13,
              color: "var(--fg-secondary)"
            }}
          >
            No threads in this view.
          </div>
        </div>
      ) : (
        <div style={{ padding: "0 16px" }}>
          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-lg)",
              overflow: "hidden"
            }}
          >
            {filtered.map((t, i) => (
              <Link
                key={t.id}
                href={`/coach/inbox/${t.id}`}
                style={{
                  textDecoration: "none",
                  color: "inherit",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 14px",
                  borderBottom:
                    i < filtered.length - 1 ? "1px solid var(--border-subtle)" : "none"
                }}
              >
                <Avatar name={t.clientName} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      marginBottom: 2
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        letterSpacing: "-0.01em",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }}
                    >
                      {t.clientName}
                    </div>
                    {t.pinned && <span className="badge neutral">Pinned</span>}
                    {t.checkin && <span className="badge info">Check-in</span>}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: t.unread > 0 ? "var(--fg-primary)" : "var(--fg-tertiary)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      fontWeight: t.unread > 0 ? 500 : 400
                    }}
                  >
                    {t.lastFromMe && (
                      <span style={{ color: "var(--fg-tertiary)" }}>You: </span>
                    )}
                    {t.lastMessage}
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: 4,
                    flexShrink: 0
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      color: "var(--fg-tertiary)",
                      fontVariantNumeric: "tabular-nums"
                    }}
                  >
                    {t.time}
                  </span>
                  {t.unread > 0 && (
                    <span
                      style={{
                        minWidth: 18,
                        height: 18,
                        padding: "0 5px",
                        borderRadius: 99,
                        background: "var(--accent-primary)",
                        color: "white",
                        fontSize: 10,
                        fontWeight: 600,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontVariantNumeric: "tabular-nums"
                      }}
                    >
                      {t.unread}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
