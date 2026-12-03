function clamp(value) {
  return Math.min(1, Math.max(0, value));
}

function makeGrains(canvas, photo) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const { width, height } = canvas;
  const sourceX = photo.naturalWidth;
  const sourceY = photo.naturalHeight;
  let seed = 43;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Cut twelve different fragments from the lit slope of the grounds photograph.
  const tile = 20;
  const variants = 12;
  const sprites = document.createElement("canvas");
  sprites.width = tile * variants;
  sprites.height = tile;
  const atlas = sprites.getContext("2d");
  for (let index = 0; index < variants; index++) {
    atlas.save();
    atlas.translate(index * tile + 10, 10);
    atlas.rotate(random() * Math.PI);
    atlas.beginPath();
    for (let point = 0; point < 7; point++) {
      const angle = point * Math.PI * 2 / 7;
      const edge = 5.5 + random() * 3.8;
      atlas.lineTo(Math.cos(angle) * edge, Math.sin(angle) * edge * (0.63 + index % 3 * 0.12));
    }
    atlas.closePath();
    atlas.clip();
    const x = sourceX * (0.25 + 0.031 * index);
    const y = sourceY * (0.694 + random() * 0.065);
    atlas.drawImage(photo, x, y, 35, 35, -10, -10, tile, tile);
    atlas.restore();
  }

  // A precomposited field of distant photographic powder adds volume in one draw.
  const powder = document.createElement("canvas");
  powder.width = 146;
  powder.height = 184;
  const powderContext = powder.getContext("2d");
  for (let index = 0; index < 106; index++) {
    const depth = 1 - random() ** 1.65;
    const spread = (random() - 0.5) * (0.22 + 0.78 * depth);
    const size = 1.4 + random() ** 1.8 * 2.8;
    powderContext.globalAlpha = 0.24 + depth * 0.43;
    powderContext.drawImage(sprites, index % variants * tile, 0, tile, tile,
      (0.40 + depth * 0.1 + spread) * powder.width, depth * 166 + 8, size, size);
  }

  const grains = Array.from({ length: 122 }, (_, index) => {
    const depth = index % 11;
    const near = depth >= 8;
    return {
      sprite: index % variants * tile,
      spread: (random() - 0.5) * (near ? 1.16 : 0.94),
      lift: 0.29 + random() ** 0.91 * (near ? 0.40 : 0.53),
      delay: random() * 0.22,
      landing: random() * 0.11,
      size: near ? 4.1 + random() ** 1.4 * 7.7 : 1.65 + random() ** 1.25 * 3.1,
      weight: near ? 0.73 + random() * 0.25 : 0.53 + random() * 0.34,
    };
  });
  let lastTime;
  let drawn = false;

  return (time) => {
    if (time === lastTime) return;
    lastTime = time;
    if (time > 2.06) {
      if (drawn) context.clearRect(0, 0, width, height);
      drawn = false;
      return;
    }

    context.clearRect(0, 0, width, height);
    drawn = true;
    const burst = clamp((time - 0.60) / 1.47);
    const envelope = Math.sin(Math.PI * burst);
    if (envelope > 0) {
      const reach = 1 - (1 - burst) ** 2;
      const spread = 0.22 + reach * 0.63;
      context.globalAlpha = envelope * 0.83;
      context.drawImage(powder, (0.50 - spread / 2) * width, (0.62 - envelope * 0.52) * height,
        spread * width, (0.14 + envelope * 0.55) * height);
    }

    const count = time < 0.60 ? 10 : grains.length;
    for (let index = 0; index < count; index++) {
      const grain = grains[index];
      let x;
      let y;
      let alpha;
      if (time < 0.60) {
        x = 0.51 + grain.spread * 0.54;
        y = 0.75 - grain.lift * (0.40 + time * 0.14);
        alpha = (1 - clamp((time - 0.47) / 0.13)) * 0.25;
      } else {
        const age = clamp((burst - grain.delay) / (1 - grain.delay));
        if (age <= 0 || age >= 1) continue;
        const reach = 1 - (1 - age) ** 2;
        const arc = 4 * age * (1 - age);
        x = 0.51 + grain.spread * reach - arc * 0.07;
        y = 0.75 + age * grain.landing - arc * grain.lift;
        alpha = Math.min(1, age * 10) * Math.min(1, (1 - age) * 2.9) * grain.weight;
      }

      const size = grain.size;
      context.globalAlpha = alpha;
      context.drawImage(sprites, grain.sprite, 0, tile, tile, x * width, y * height, size, size);
    }
    context.globalAlpha = 1;
  };
}

function makeExtraction(canvas) {
  const context = canvas.getContext("2d");
  const texture = new Image();
  const droplet = document.createElement("canvas");
  droplet.width = 18;
  droplet.height = 30;
  let ready = false;
  let loading;
  let drawn = false;
  let lastTime;
  // The 878 × 1560 photo plane places the spout at y 453 and the raised cup at y 1095.
  const mouth = { x: 133 * canvas.width / 278, y: 25 * canvas.height / 712 };
  const basin = { x: 137 * canvas.width / 278, y: 667 * canvas.height / 712 };
  const fallHeight = basin.y - mouth.y;

  function load() {
    if (!context) return Promise.resolve(false);
    if (!loading) {
      texture.src = canvas.dataset.texture;
      loading = texture.decode().then(() => {
        const stamp = droplet.getContext("2d");
        stamp.beginPath();
        stamp.ellipse(9, 15, 8.5, 14.5, 0, 0, Math.PI * 2);
        stamp.clip();
        stamp.drawImage(texture, texture.width * 0.44, texture.height * 0.15,
          texture.width * 0.13, texture.height * 0.066, 0, 0, droplet.width, droplet.height);
        ready = true;
        return true;
      }, () => false);
    }
    return loading;
  }

  function drop(x, y, width, height, opacity) {
    context.globalAlpha = opacity;
    context.drawImage(droplet, x - width / 2, y - height / 2, width, height);
  }

  function center(depth, phase) {
    return (basin.x - mouth.x) * depth + Math.sin(depth * 15 - phase) * Math.sin(Math.PI * depth) * 3.1;
  }

  function textureRow(depth, phase) {
    return clamp(depth + Math.sin(Math.PI * depth) * 0.07 * Math.sin(phase - depth * 10)) * texture.height;
  }

  function paint(time) {
    if (!ready || time === lastTime) return;
    lastTime = time;
    if (time < 1.73 || time > 3.20) {
      if (drawn) context.clearRect(0, 0, canvas.width, canvas.height);
      drawn = false;
      return;
    }
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawn = true;
    const progress = clamp((time - 1.83) / 1.18);
    const phase = progress * 18;
    const length = fallHeight * clamp((progress - 0.12) / 0.53) ** 1.42;
    const connected = clamp((progress - 0.59) / 0.10);

    // Sharing a sampled edge between sheared bands keeps the liquid continuous.
    for (let row = 0; row < length;) {
      const step = Math.min(row < 42 ? 6 : 9, length - row);
      const depth = row / fallHeight;
      const next = (row + step) / fallHeight;
      const tip = row / length;
      const offset = center(depth, phase);
      const shear = (center(next, phase) - offset) / step;
      const pressure = Math.sin(depth * 21 - phase * 1.4) * Math.sin(Math.PI * depth) * 5.3;
      const span = (30 + 35 * (1 - Math.exp(-depth * 12)) + pressure) * (1 - (1 - connected) * tip ** 12 * 0.48);
      const sourceY = textureRow(depth, phase);
      const band = Math.max(0.01, textureRow(next, phase) - sourceY);
      context.setTransform(1, 0, shear, 1, mouth.x + offset, mouth.y + row);
      context.drawImage(texture, 0, sourceY, texture.width, band, -span / 2, 0, span, step + 0.28);
      row += step;
    }
    context.resetTransform();

    for (let index = 0; index < 3; index++) {
      const fall = clamp((progress - 0.067 - index * 0.083) / (0.53 - index * 0.054));
      if (fall <= 0 || fall >= 1) continue;
      const x = mouth.x + (index - 1) * 3 * fall;
      const y = mouth.y + fallHeight * fall ** 1.88;
      const opacity = Math.sin(Math.PI * fall) * 0.96;
      if (y > mouth.y + length + 4 || length < 3) drop(x, y, 4.7 - index, 7.5 - index, opacity);
    }

    const impact = clamp((progress - 0.62) / 0.29);
    if (impact > 0) {
      const wave = Math.sin(Math.PI * impact);
      drop(basin.x, basin.y + 0.6, 8 + impact * 25, 1.3 + impact * 2.3, (wave + 0.22) * 0.64);
      for (let index = 0; index < 4; index++) {
        const arc = clamp(impact * 1.48 - index * 0.09);
        if (arc <= 0 || arc >= 1 || wave < 0.08) continue;
        const direction = index % 2 ? 1 : -1;
        drop(basin.x + direction * arc * (17 + index * 2), basin.y - Math.sin(Math.PI * arc) * (6 + index * 3),
          2.2, 3.5, wave * (0.68 - index * 0.09));
      }
    }
    context.globalAlpha = 1;
  }

  return { load, paint };
}

export function makeJourneyEffects(root) {
  const photo = root.querySelector('[data-coffee-frame="ground"] [data-journey-plate]');
  const paintGrains = makeGrains(root.querySelector(".coffee-grains"), photo);
  const extraction = makeExtraction(root.querySelector("[data-extraction-canvas]"));
  const foam = root.querySelector("[data-coffee-foam]");
  return {
    paint(time) {
      paintGrains(time);
      extraction.paint(time);
    },
    loadExtraction: extraction.load,
    loadFoam() {
      if (foam.hasAttribute("src")) return;
      foam.src = foam.dataset.coffeeFoam;
      void foam.decode().then(() => { foam.hidden = false; }, () => {});
    },
  };
}
