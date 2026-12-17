import { useEffect, useRef, useState } from "react";
import { loader } from "./motion";

const length = 6.2;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
function smooth(v: number, a: number, b: number) {
  const n = clamp((v - a) / (b - a));
  return n * n * (3 - 2 * n);
}
export const chapters = [1.37, 2.88, 5.92];
export function useJourney() {
  const root = useRef<HTMLElement>(null);
  const drawing = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const [position, setPosition] = useState("home");
  const [reduce, setReduce] = useState(false);

  function jump(point: number) {
    const area = root.current!;
    if (
      matchMedia("(prefers-reduced-motion: reduce), (max-height: 550px)")
        .matches &&
      point
    ) {
      document.getElementById("services")?.scrollIntoView();
      return;
    }
    const max = area.offsetHeight - area.firstElementChild!.clientHeight;
    window.scrollTo({
      top: area.offsetTop + max * (point / length),
      behavior: reduce ? "instant" : "smooth",
    });
  }

  useEffect(() => {
    const element = root.current!;
    const player = loader(drawing.current!);
    const prefs = matchMedia(
      "(prefers-reduced-motion: reduce), (max-height: 550px)",
    );
    let frame = 0,
      progress = -1,
      unit = 1,
      origin = 0,
      height = 1,
      ready = false;
    let section = "home",
      chapter = 0;
    function paint(p: number) {
      const set = (key: string, value: number) =>
        element.style.setProperty("--" + key, String(+value.toFixed(5)));
      const step = (a: number, b: number) => smooth(p, a, b);
      const cargo = p >= 0.34 ? 1 : 0;
      const turn = step(2.1, 2.68);
      const reveal = step(4.16, 5.08);
      const zoom = step(4.86, 5.83);
      const opening = step(0, 0.48);
      set("opening", opening);
      set("intro", 1 - step(0.01, 0.32));
      set("photo", 1 - cargo);
      set("model", cargo);
      set("load", step(0.4, 0.66) * (1 - step(1.93, 2.14)));
      set("road", turn);
      set("roadMove", (p * 220) % 12);
      set("truckScale", 1 - 0.28 * turn);
      set("truckShift", step(2.9, 4.83) * 0.13);
      set("roadText", step(2.43, 2.78));
      set("cards", clamp((p - 2.85) / 1.23));
      set("sea", reveal);
      set("zoom", zoom);
      set("tide", step(5.22, 6.2));
      set("atSea", step(5.24, 5.82));
      set("seaTitle", step(4.82, 5.1) * (1 - step(5.29, 5.62)));
      set("hideControls", step(0.01, 0.3));
      set("track", p / length);
      const index = p < 2.38 ? 0 : p < 4.96 ? 1 : 2;
      if (chapter !== index) {
        chapter = index;
        setActive(index);
      }
      if (p > 0.015 && !ready) {
        ready = true;
        void player.start();
      }
      player.show(Math.round(clamp((p - 0.46) / 2.16) * 120));
      element.dataset.panel =
        p < 0.33 ? "intro" : p < 2.43 ? "cargo" : p < 4.8 ? "road" : "sea";
    }
    function update() {
      frame = 0;
      const raw = (window.scrollY - origin) / unit;
      const target = prefs.matches ? 0 : clamp(raw / length) * length;
      // Dampen wheel steps without intercepting native scrolling or touch.
      if (
        progress < 0 ||
        Math.abs(target - progress) > 1.45 ||
        Math.abs(target - progress) < 0.001 ||
        prefs.matches
      )
        progress = target;
      else progress += (target - progress) * 0.21;
      paint(progress);
      const where = (
        prefs.matches
          ? window.scrollY > height * 0.65
          : raw > length + (height * 0.115) / unit
      )
        ? "about"
        : progress > 0.28
          ? "journey"
          : "home";
      if (where !== section) {
        setPosition(where);
        section = where;
      }
      if (progress !== target) frame = requestAnimationFrame(update);
    }
    function resize() {
      origin = element.offsetTop;
      height = element.firstElementChild!.clientHeight;
      unit = Math.max(1, (element.offsetHeight - height) / length);
      setReduce(prefs.matches);
      if (!frame) frame = requestAnimationFrame(update);
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    resize();
    const observe = new ResizeObserver(resize);
    observe.observe(element);
    const timer = window.setTimeout(() => {
      if (
        !prefs.matches &&
        !(navigator as Navigator & { connection?: { saveData?: boolean } })
          .connection?.saveData
      ) {
        ready = true;
        void player.start();
      }
    }, 850);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", resize);
    prefs.addEventListener("change", resize);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      observe.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      prefs.removeEventListener("change", resize);
      player.stop();
    };
  }, []);
  return { root, drawing, jump, active, position, reduce };
}
