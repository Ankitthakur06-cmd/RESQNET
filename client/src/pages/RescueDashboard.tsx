import { useEffect, useRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import RescueApp from "../rescue-ui/App.jsx";
import rescueCss from "../rescue-ui/index.css?raw";
import leafletCss from "leaflet/dist/leaflet.css?raw";

function buildIsolatedStyles(): string {
  const rescueScoped = rescueCss
    .replace(/:root\s*\{/g, ":host {")
    .replace(/(^|[}\s])body\s*\{/g, "$1:host {");

  return `${rescueScoped}\n${leafletCss}`;
}

/**
 * Mounts the teammate-provided rescue dashboard inside a ShadowRoot.
 *
 * The rescue source files are copied unchanged under src/rescue-ui.
 * Shadow DOM keeps its global CSS from changing the citizen/base UI while
 * preserving the rescue dashboard's original markup, styles, and behavior.
 */
export function RescueDashboard() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // React StrictMode intentionally runs effects twice in development.
    // A host element can only have one ShadowRoot, so reuse the existing
    // root on the second pass instead of calling attachShadow() again.
    const shadowRoot = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    shadowRoot.replaceChildren();

    const style = document.createElement("style");
    style.textContent = buildIsolatedStyles();
    shadowRoot.appendChild(style);

    const mountPoint = document.createElement("div");
    mountPoint.style.minHeight = "100vh";
    mountPoint.style.width = "100%";
    shadowRoot.appendChild(mountPoint);

    const root: Root = createRoot(mountPoint);
    root.render(<RescueApp />);

    return () => {
      root.unmount();
      // Keep the ShadowRoot attached to the host so StrictMode can mount
      // the rescue UI again without throwing NotSupportedError.
      shadowRoot.replaceChildren();
    };
  }, []);

  return <div ref={hostRef} style={{ display: "block", width: "100%", minHeight: "100%" }} />;
}
