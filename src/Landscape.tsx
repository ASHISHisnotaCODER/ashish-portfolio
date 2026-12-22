import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useNear } from "./useNear";
const Scene = lazy(() => import("./about/GridScene"));
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function Landscape({
  active,
  hover,
}: {
  active: number;
  hover: number;
}) {
  const [show, setShow] = useState(false);
  const [landscape, near] = useNear<HTMLDivElement>(220);
  const fail = useCallback(() => setShow(false), []);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      if (
        !media.matches &&
        (nav.deviceMemory ?? 8) > 2 &&
        nav.hardwareConcurrency > 2 &&
        !nav.connection?.saveData
      ) {
        const test = document
          .createElement("canvas")
          .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
        if (test) {
          test.getExtension("WEBGL_lose_context")?.loseContext();
          setShow(true);
        }
      }
      observer.disconnect();
    });
    function check() {
      setShow(false);
      observer.observe(document.getElementById("landscape")!);
    }
    check();
    media.addEventListener("change", check);
    return () => {
      media.removeEventListener("change", check);
      observer.disconnect();
    };
  }, []);
  return (
    <div id="landscape" ref={landscape} aria-hidden="true">
      <img loading="lazy" decoding="async" alt="" src={near ? "/network.webp" : undefined} />
      {show && (
        <Boundary>
          <Suspense fallback={null}>
            <Scene active={active} hover={hover} fail={fail} />
          </Suspense>
        </Boundary>
      )}
    </div>
  );
}
