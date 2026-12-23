"use client";

import { useEffect, useRef } from "react";

type ResizedFrame = HTMLIFrameElement & { iFrameResizer?: { removeListeners(): void } };

/** Ticket Tailor's official embed. Payment happens inside their frame. */
export function TicketWidget({ url }: { url: string }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = container.current;
    if (!element) return;

    const widget = document.createElement("div");
    widget.className = "tt-widget";
    const script = document.createElement("script");
    script.src = "https://cdn.tickettailor.com/js/widgets/min/widget.js";
    const options = {
      url: `${url}?ref=website_widget`,
      type: "inline",
      inlineMinimal: "true",
      inlineShowLogo: "false",
      inlineBgFill: "true",
      inlineInheritRefFromUrlParam: "",
      inlineRef: "website_widget",
    };
    Object.assign(script.dataset, options);
    widget.append(script);
    element.append(widget);

    return () => {
      // Their script keeps a list of frames to resize, and warns about each one
      // that has gone missing. This takes ours off the list before removing it.
      element.querySelector<ResizedFrame>("iframe")?.iFrameResizer?.removeListeners();
      element.replaceChildren();
    };
  }, [url]);

  return (
    <div className="ticket-widget">
      <div ref={container} />
      <p>
        Tickets not loading? <a href={url}>Open checkout on Ticket Tailor</a>
      </p>
    </div>
  );
}
