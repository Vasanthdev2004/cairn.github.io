import { Component, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";

/** A picture that breaks must never take the words with it. */
class Safe extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? null : this.props.children; }
}

/** A painted place behind the words of its section. It is fetched when the section is about one window away. */
export function place<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  return function Place(props: P) {
    const [Scene, setScene] = useState<ComponentType<P> | null>(null), hold = useRef<HTMLDivElement>(null);
    useEffect(() => {
      const io = new IntersectionObserver((seen) => {
        if (!seen.some((e) => e.isIntersecting)) return;
        io.disconnect(); load().then((m) => setScene(() => m.default), (e) => console.warn("Without a picture:", e));
      }, { rootMargin: "160% 0px" });
      io.observe(hold.current!); return () => io.disconnect();
    }, []);
    return <div className="place" ref={hold}>{Scene && <Safe><Scene {...props} /></Safe>}</div>;
  };
}
