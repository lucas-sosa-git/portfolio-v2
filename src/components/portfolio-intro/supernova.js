import { SUPERNOVA } from "./introConfig.js";

const TAU = 2 * Math.PI;

// The sides buckle first. The corners hold their shape until the last squeeze.
export function logoOutline(pressure, time) {
  let path = "";
  for (let i = 0; i < 96; i++) {
    const angle = TAU * i / 96;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    const square = (x ** 6 + y ** 6) ** (-1 / 6);
    const side = 0.5 + 0.5 * Math.cos(4 * angle);
    const ripple = 0.045 * Math.sin(3 * angle + time * 9) +
      0.027 * Math.sin(7 * angle - time * 16);
    const r = 48 * square * (1 + pressure * (ripple - 0.25 * side));
    const twist = pressure * (0.19 * side + 0.055 * Math.sin(2 * angle + time * 11));
    path += `${i ? "L" : "M"}${(r * Math.cos(angle + twist)).toFixed(2)} ${(r * Math.sin(angle + twist)).toFixed(2)}`;
  }
  return path + "Z";
}

// Two strands of hot gas ripple on opposite sides of the circular opening.
export function shockFilaments(front) {
  const radius = 500 * front;
  const width = Math.min(12, radius * 0.18);
  let path = "";
  for (const layer of [-1, 1]) {
    const phase = front * 14 + layer;
    for (let i = 0; i < 480; i++) {
      const a = TAU * i / 480;
      const ripple = 0.52 * Math.sin(7 * a + phase) +
        0.29 * Math.sin(17 * a - phase * 1.4) +
        0.12 * Math.sin(43 * a + phase * 2) +
        0.07 * Math.sin(83 * a - phase * 3);
      const r = radius + width * (ripple + layer * 0.46);
      path += `${i ? "L" : "M"}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
    }
    path += "Z";
  }
  return path;
}

export function createParticles(compact) {
  const count = compact ? SUPERNOVA.mobileParticles : SUPERNOVA.particles;
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.random() * TAU;
    const near = i % 3 === 0;
    return {
      angle,
      radius: near ? 54 + Math.random() * 155 : 500 * Math.sqrt(Math.random()),
      spin: (near ? 2.3 : 0.35) + Math.random() * 1.5,
      arrival: 0.64 + Math.random() * 0.36,
      delay: Math.random() ** 2 * 0.17,
      speed: 0.48 + Math.random() * 0.84,
      lifetime: 0.32 + Math.random() * 0.68,
      tail: 0.002 + Math.random() ** 4 * 0.025,
      layer: i % 13 === 0 ? 2 : i % 4 === 0 ? 1 : 0,
    };
  });
}

// Project the velocity onto each orbit for motion trails. Batching by color
// keeps the SVG at three paths regardless of particle count.
export function particlePaths(particles, infall, expansion) {
  const paths = ["", "", ""];
  for (const star of particles) {
    let radius, angle, radial, tangent;
    if (expansion > 0) {
      const age = expansion - star.delay;
      if (age <= 0 || age >= star.lifetime) continue;
      const travel = age * (2 - age);
      const fade = Math.min(1, (star.lifetime - age) * 5);
      angle = star.angle + 0.12 * Math.sin(5 * star.angle) + 0.09 * age * star.spin;
      radius = 500 * star.speed * travel;
      radial = -Math.min(radius, 1000 * star.speed * (1 - age) * star.tail * fade);
      tangent = -radius * 0.09 * star.spin * star.tail * fade;
    } else {
      const age = infall / star.arrival;
      if (age >= 1) continue;
      const fall = 0.32 * age + 0.68 * age ** 3;
      radius = star.radius * (1 - fall);
      angle = star.angle + star.spin * (0.36 * age + 1.35 * age ** 3);
      radial = star.radius * (0.32 + 2.04 * age ** 2) * star.tail;
      tangent = -radius * star.spin * (0.36 + 4.05 * age ** 2) * star.tail;
    }
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    const start = `M${(radius * x).toFixed(1)} ${(radius * y).toFixed(1)}`;
    const dx = radial * x - tangent * y;
    const dy = radial * y + tangent * x;
    if (expansion <= 0 && tangent < -6) {
      // Long trails curve back along the spiral instead of cutting across it.
      const turn = angle + 2 * tangent / radius;
      const outer = radius + 2 * radial;
      paths[star.layer] += start + `Q${(radius * x + dx).toFixed(1)} ${(radius * y + dy).toFixed(1)} ` +
        `${(outer * Math.cos(turn)).toFixed(1)} ${(outer * Math.sin(turn)).toFixed(1)}`;
    } else {
      paths[star.layer] += start + `l${dx.toFixed(1)} ${dy.toFixed(1)}`;
    }
  }
  return paths;
}
