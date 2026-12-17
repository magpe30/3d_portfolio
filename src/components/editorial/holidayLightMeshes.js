import {
  BufferGeometry,
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DataTexture,
  Group,
  LinearFilter,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TubeGeometry,
  Vector3,
} from 'three';

function glowTexture() {
  const size = 64;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const radius = Math.hypot(((x + 0.5) / size) * 2 - 1, ((y + 0.5) / size) * 2 - 1);
      const offset = (y * size + x) * 4;
      pixels.set(
        [
          255,
          255,
          255,
          Math.round(255 * Math.exp(-3 * radius * radius) * Math.max(0, 1 - radius) ** 2),
        ],
        offset,
      );
    }
  }
  const texture = new DataTexture(pixels, size, size);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function addHolidayLights({ intact, fragments }, strands) {
  const cord = new MeshStandardMaterial({ color: '#111111', roughness: 0.8 });
  const brokenCord = new LineBasicMaterial({ color: '#111111' });
  const socketGeometry = new CylinderGeometry(0.038, 0.043, 0.075, 8);
  const bulbGeometry = new SphereGeometry(0.063, 12, 10);
  const filamentGeometry = new SphereGeometry(0.032, 8, 6);
  const filament = new MeshBasicMaterial({ color: '#fffbe6', toneMapped: false });
  const texture = glowTexture();
  const materials = new Map();
  const wires = new Map();
  const nearest = ([x, y]) =>
    fragments.reduce((best, shard) =>
      Math.hypot(x - shard.origin[0], y - shard.origin[1]) <
      Math.hypot(x - best.origin[0], y - best.origin[1])
        ? shard
        : best,
    );
  for (const { points, bulbs } of strands) {
    const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
    intact.add(new Mesh(new TubeGeometry(curve, points.length, 0.016, 6, false), cord));
    // Keep short cord pieces and their bulbs attached to the glass when it shatters.
    points.slice(1).forEach((point, index) => {
      const previous = points[index];
      const shard = nearest(point.map((value, axis) => (value + previous[axis]) / 2));
      if (!wires.has(shard)) wires.set(shard, []);
      for (const p of [previous, point]) {
        wires.get(shard).push(new Vector3(p[0] - shard.origin[0], p[1] - shard.origin[1], p[2]));
      }
    });
    for (const { position, normal, color } of bulbs) {
      if (!materials.has(color))
        materials.set(color, [
          new MeshBasicMaterial({
            color: new Color(color).lerp(new Color('#fff5d0'), 0.3),
            toneMapped: false,
          }),
          new SpriteMaterial({
            map: texture,
            color,
            transparent: true,
            opacity: 0.65,
            depthWrite: false,
            toneMapped: false,
          }),
          new SpriteMaterial({
            map: texture,
            color: '#fff7db',
            blending: AdditiveBlending,
            opacity: 0.9,
            depthWrite: false,
            toneMapped: false,
          }),
        ]);
      const [lit, glow, bloom] = materials.get(color);
      const bulb = new Group();
      bulb.position.set(...position);
      bulb.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(...normal).normalize());
      const socket = new Mesh(socketGeometry, cord);
      socket.position.y = 0.035;
      const lens = new Mesh(bulbGeometry, lit);
      lens.position.y = 0.12;
      lens.scale.y = 1.4;
      const core = new Mesh(filamentGeometry, filament);
      core.position.set(0, 0.13, 0.045);
      core.scale.y = 1.5;
      const halo = new Sprite(glow);
      halo.position.y = 0.12;
      halo.scale.setScalar(0.68);
      const shine = new Sprite(bloom);
      shine.position.y = 0.12;
      shine.scale.setScalar(0.32);
      bulb.add(socket, lens, core, halo, shine);
      intact.add(bulb);
      const shard = nearest(position);
      const fragmentBulb = bulb.clone();
      fragmentBulb.position.x -= shard.origin[0];
      fragmentBulb.position.y -= shard.origin[1];
      shard.mesh.add(fragmentBulb);
    }
  }
  for (const [shard, points] of wires) {
    shard.mesh.add(new LineSegments(new BufferGeometry().setFromPoints(points), brokenCord));
  }
}
