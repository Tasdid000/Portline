// Each binary pack is a sequence of little-endian (index, length, WebP)
// records. The first pack gives a usable animation on a slow connection.
export function loader(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const source = new Map<number, Blob>();
  const ready = new Map<number, ImageBitmap>();
  const pending = new Set<number>();
  const controller = new AbortController();
  let stopped = false,
    current = 0,
    painted = -1,
    direction = 1;
  let loading = false;
  const endFrame = 120;

  function render() {
    if (stopped) return;
    let best = -1;
    for (const frame of ready.keys()) {
      if (best < 0 || Math.abs(frame - current) < Math.abs(best - current))
        best = frame;
    }
    if (best < 0 || best === painted) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(ready.get(best)!, 0, 0, canvas.width, canvas.height);
    painted = best;
    canvas.dataset.loaded = "true";
    canvas.dataset.frame = String(best);
  }

  function prepare() {
    if (stopped || pending.size >= 3) return;
    const priority = (i: number) =>
      Math.abs(i - current) + ((i - current) * direction < 0 ? 1.5 : 0);
    const nearby = [...source.keys()]
      .sort((a, b) => priority(a) - priority(b))
      .slice(0, 9);
    for (const i of nearby) {
      if (pending.size >= 3) break;
      if (ready.has(i) || pending.has(i)) continue;
      pending.add(i);
      createImageBitmap(source.get(i)!)
        .then((image) => {
          if (stopped) {
            image.close();
            return;
          }
          ready.set(i, image);
          render();
          if (ready.size > 15) {
            const far = [...ready.keys()].sort(
              (a, b) => priority(b) - priority(a),
            )[0];
            ready.get(far)?.close();
            ready.delete(far);
          }
        })
        .catch(() => source.delete(i))
        .finally(() => {
          pending.delete(i);
          prepare();
        });
    }
  }

  async function start() {
    if (loading || stopped || typeof createImageBitmap === "undefined") return;
    loading = true;
    for (const name of ["key", "even", "odd", "fine"]) {
      if (stopped) return;
      try {
        const res = await fetch("/motion/" + name + ".bin", {
          signal: controller.signal,
        });
        if (!res.ok) continue;
        const data = await res.arrayBuffer();
        const buf = new DataView(data);
        for (let offset = 0; offset + 5 < data.byteLength;) {
          const index = buf.getUint8(offset);
          const size = buf.getUint32(offset + 1, true);
          offset += 5;
          if (index > endFrame || size > data.byteLength - offset) break;
          source.set(
            index,
            new Blob([new Uint8Array(data, offset, size)], {
              type: "image/webp",
            }),
          );
          offset += size;
        }
        prepare();
      } catch {
        /* The static truck remains available offline. */
      }
    }
  }

  function show(frame: number) {
    if (frame !== current) {
      direction = frame > current ? 1 : -1;
      current = frame;
      render();
      prepare();
    }
  }
  return {
    start,
    show,
    stop() {
      stopped = true;
      controller.abort();
      ready.forEach((image) => image.close());
      ready.clear();
      source.clear();
    },
  };
}
