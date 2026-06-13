"use client";

import type { CSSProperties, ReactNode } from "react";

// iOS device chrome — status bar, dynamic island, home indicator.
// Ported 1:1 from docs/REVISION/Metron/ios-frame.jsx so the local "simulator"
// matches the REVISION design canvas exactly.

export function IOSStatusBar({ dark = false, time = "9:41" }: { dark?: boolean; time?: string }) {
  const c = dark ? "#fff" : "#000";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "21px 30px 0",
        boxSizing: "border-box",
        position: "relative",
        zIndex: 20,
        width: "100%",
        height: 54,
        pointerEvents: "none"
      }}
    >
      <span
        style={{
          fontFamily: '-apple-system, "SF Pro", system-ui',
          fontWeight: 600,
          fontSize: 17,
          lineHeight: "22px",
          color: c,
          minWidth: 60
        }}
      >
        {time}
      </span>
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <svg width="19" height="12" viewBox="0 0 19 12" aria-hidden>
          <rect x="0" y="7.5" width="3.2" height="4.5" rx="0.7" fill={c} />
          <rect x="4.8" y="5" width="3.2" height="7" rx="0.7" fill={c} />
          <rect x="9.6" y="2.5" width="3.2" height="9.5" rx="0.7" fill={c} />
          <rect x="14.4" y="0" width="3.2" height="12" rx="0.7" fill={c} />
        </svg>
        <svg width="17" height="12" viewBox="0 0 17 12" aria-hidden>
          <path d="M8.5 3.2C10.8 3.2 12.9 4.1 14.4 5.6L15.5 4.5C13.7 2.7 11.2 1.5 8.5 1.5C5.8 1.5 3.3 2.7 1.5 4.5L2.6 5.6C4.1 4.1 6.2 3.2 8.5 3.2Z" fill={c} />
          <path d="M8.5 6.8C9.9 6.8 11.1 7.3 12 8.2L13.1 7.1C11.8 5.9 10.2 5.1 8.5 5.1C6.8 5.1 5.2 5.9 3.9 7.1L5 8.2C5.9 7.3 7.1 6.8 8.5 6.8Z" fill={c} />
          <circle cx="8.5" cy="10.5" r="1.5" fill={c} />
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden>
          <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" stroke={c} strokeOpacity="0.35" fill="none" />
          <rect x="2" y="2" width="20" height="9" rx="2" fill={c} />
          <path d="M25 4.5V8.5C25.8 8.2 26.5 7.2 26.5 6.5C26.5 5.8 25.8 4.8 25 4.5Z" fill={c} fillOpacity="0.4" />
        </svg>
      </div>
    </div>
  );
}

type IOSDeviceProps = {
  children: ReactNode;
  nav?: ReactNode;
  width?: number;
  height?: number;
  dark?: boolean;
  style?: CSSProperties;
};

export function IOSDevice({
  children,
  nav,
  width = 402,
  height = 874,
  dark = false,
  style
}: IOSDeviceProps) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 48,
        overflow: "hidden",
        position: "relative",
        background: dark ? "#000" : "#F2F2F7",
        boxShadow: "0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.12)",
        fontFamily: "-apple-system, system-ui, sans-serif",
        WebkitFontSmoothing: "antialiased",
        flexShrink: 0,
        ...style
      }}
    >
      {/* Dynamic Island */}
      <div
        style={{
          position: "absolute",
          top: 11,
          left: "50%",
          transform: "translateX(-50%)",
          width: 126,
          height: 37,
          borderRadius: 24,
          background: "#000",
          zIndex: 50,
          pointerEvents: "none"
        }}
      />
      {/* Status bar (absolute, overlays scrolling content) */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 10 }}>
        <IOSStatusBar dark={dark} />
      </div>

      {/* Stack: scroll area + optional nav at bottom */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column" }}>
        <div className="ios-device-scroll" style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
          {children}
        </div>
        {nav && <div className="ios-device-nav">{nav}</div>}
      </div>

      {/* Home indicator */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 60,
          height: 34,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
          paddingBottom: 8,
          pointerEvents: "none"
        }}
      >
        <div
          style={{
            width: 139,
            height: 5,
            borderRadius: 100,
            background: dark ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.25)"
          }}
        />
      </div>
    </div>
  );
}

/**
 * PhoneShell — renders content inside an iOS device frame on desktop and
 * full-bleed on mobile. Accepts an optional `nav` that stays pinned to the
 * bottom of the device frame (instead of the viewport).
 */
export function PhoneShell({
  children,
  nav,
  dark = false
}: {
  children: ReactNode;
  nav?: ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="phone-shell">
      <div className="phone-shell-stage">
        <IOSDevice dark={dark} nav={nav}>
          {children}
        </IOSDevice>
      </div>
      <div className="phone-shell-flat">
        {children}
        {nav}
      </div>
    </div>
  );
}
