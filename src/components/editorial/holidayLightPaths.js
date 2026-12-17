export const bulbColors = ['#ffbb54', '#ef5449', '#54cba0', '#83bfff'];

// Leave clearance around the beveled rectangular glass, including its corners.
// A tight ellipse intersects the glass and makes the cord appear embedded.
function strand(strokes, radius, turns, transform) {
  const lengths = strokes
    .slice(1)
    .map(([x, y], index) => Math.hypot(x - strokes[index][0], y - strokes[index][1]));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const pointAt = (t) => {
    let distance = t * total;
    let segment = 0;
    while (segment < lengths.length - 1 && distance > lengths[segment]) {
      distance -= lengths[segment++];
    }
    const [x, y] = strokes[segment];
    const dx = strokes[segment + 1][0] - x;
    const dy = strokes[segment + 1][1] - y;
    const length = lengths[segment];
    const angle = Math.PI / 2 + t * turns * Math.PI * 2;
    const normal = [
      -(dy / length) * Math.cos(angle),
      (dx / length) * Math.cos(angle),
      Math.sin(angle),
    ];
    const position = [
      x + (dx * distance) / length - (dy / length) * radius * Math.cos(angle),
      y + (dy * distance) / length + (dx / length) * radius * Math.cos(angle),
      0.35 * Math.sin(angle),
    ];
    return { position, normal };
  };
  return {
    transform,
    points: Array.from(
      { length: turns * 24 + 1 },
      (_, index) => pointAt(index / (turns * 24)).position,
    ),
    bulbs: Array.from({ length: turns }, (_, index) => {
      // Alternate between the two front shoulders of the wrapping cord so the
      // sockets and bulbs project past the edges instead of sitting on the face.
      const { position, normal } = pointAt((index + (index % 2 ? 0.88 : 0.12)) / turns);
      return { position, normal, color: bulbColors[index % bulbColors.length] };
    }),
  };
}

export const holidayStrands = [
  [
    strand(
      [
        [0.53, 0.85],
        [-0.65, 0],
        [0.53, -0.85],
      ],
      0.35,
      7,
      'matrix(60 0 0 -58 68 70)',
    ),
  ],
  [
    strand(
      [
        [-0.98, -0.92],
        [-0.32, 0.92],
      ],
      0.31,
      5,
      'matrix(64 0 0 -57 89 70)',
    ),
    strand(
      [
        [0.126, 0.85],
        [1.07, 0],
        [0.126, -0.85],
      ],
      0.32,
      7,
      'matrix(75 0 0 -58 88 70)',
    ),
  ],
];
