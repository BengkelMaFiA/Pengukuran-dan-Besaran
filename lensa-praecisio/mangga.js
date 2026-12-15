'use strict';

// Draw the same fruit on the pan, in the tray and under the pointer.
// Coordinates are in a 270 × 200 frame with the contact point at y = 200.
window.drawMango = (() => {
  const skins = [
    ['#edf251', '#bed72a', '#83af17', '#456804', '#ffbb07', '#378015'],
    ['#ffeb57', '#ffc226', '#f79409', '#b04d04', '#ffc401', '#ff5e10'],
    ['#ffd85a', '#ffaa1c', '#ff7617', '#ac3215', '#ffb707', '#df2820']
  ];

  function paintSkin(colors, index) {
    const skin = document.createElement('canvas');
    skin.width = 540;
    skin.height = 400;
    const c = skin.getContext('2d');
    c.scale(2, 2);
    const base = c.createRadialGradient(102, 90, 1, 133, 97, 119);
    [0, .5, .78, 1].forEach((stop, i) => base.addColorStop(stop, colors[i]));
    c.fillStyle = base;
    c.fillRect(0, 0, 270, 200);

    // Layer translucent colour, reflected light and a soft highlight.
    function spot(x, y, w, h, angle, color) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(w, h);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, color);
      g.addColorStop(1, color.slice(0, 7) + '00');
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    spot(164, 112, 107, 131, -.8, colors[4] + 'ed');
    spot(72, 52, 116, 135, -.3, colors[5] + 'ff');
    spot(116, 44, 106, 96, .4, colors[5] + 'b4');
    spot(179, 198, 148, 52, -.06, '#5e2303aa');
    spot(146, 203, 65, 20, .05, '#33190783');
    spot(227, 158, 63, 7, -1, '#fff77d6b');
    spot(56, 100, 46, 52, 0, '#fff79236');
    spot(93, 78, 61, 46, -.44, '#fffded78');
    spot(81, 75, 26, 12, -.54, '#fffffb8a');
    spot(86, 69, 9, 4, -.45, '#ffffff9a');
    spot(93, 47, 32, 9, -.2, '#41270672');

    // A fixed seed keeps the fine pores in place on every redraw.
    let seed = index + 12;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const pixels = c.getImageData(0, 0, skin.width, skin.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const grain = (rand() - .5) * 17;
      for (let j = 0; j < 3; j++) pixels.data[i + j] += grain;
    }
    c.putImageData(pixels, 0, 0);
    for (let i = 0; i < 1900; i++) {
      const x = 28 + rand() * 220, y = 38 + rand() * 166, r = .17 + rand() ** 3 * .85;
      c.fillStyle = rand() > .28 ? '#fff6a986' : '#72331250';
      c.beginPath();
      c.ellipse(x, y, r, r * .8, 0, 0, Math.PI * 2);
      c.fill();
    }
    return skin;
  }

  function drawLeaf(c) {
    c.lineCap = 'round';
    c.lineWidth = 7;
    c.strokeStyle = '#55321a';
    c.stroke(new Path2D('M93 48Q93 35 77 14'));
    c.lineWidth = 2.5;
    c.strokeStyle = '#a67735';
    c.stroke(new Path2D('M91 45Q90 35 76 15'));
    const leaf = new Path2D('M86 28C66 -2 30 11 3 42C27 38 49 66 86 28Z');
    const grad = c.createLinearGradient(40, 10, 51, 53);
    grad.addColorStop(0, '#153f1b');
    grad.addColorStop(.47, '#43891d');
    grad.addColorStop(.51, '#295f13');
    grad.addColorStop(1, '#0b451e');
    c.fillStyle = grad;
    c.fill(leaf);
    c.strokeStyle = '#c8e56b99';
    c.lineWidth = 1.1;
    c.stroke(new Path2D('M6 41Q47 21 86 28'));
    c.lineWidth = .65;
    c.strokeStyle = '#c2e88170';
    c.stroke(new Path2D('M44 29 31 22M52 28 42 18M60 27 52 16M71 27 62 18M41 30 30 40M51 28 38 43M60 27 48 43M70 27 60 41'));
  }

  const textures = skins.map(paintSkin);
  return (canvas, index, dent = 0) => {
    const c = canvas.getContext('2d');
    c.setTransform(canvas.width / 270, 0, 0, canvas.height / 200, 0, 0);
    c.clearRect(0, 0, 270, 200);
    const edge = 237 - dent;
    const body = new Path2D(`M91 46
      C142 22 200 51 226 89
      C236 104 ${edge} 103 ${edge} 118
      C${edge} 133 238 138 232 151
      C211 190 176 209 119 197
      C67 186 25 153 34 101
      C40 66 66 42 91 46Z`);
    c.save();
    c.clip(body);
    c.drawImage(textures[index], 0, 0, 270, 200);
    if (dent) {
      const shadow = c.createRadialGradient(edge, 118, 1, edge, 118, 30);
      shadow.addColorStop(0, `rgba(84, 27, 7, ${dent / 34})`);
      shadow.addColorStop(1, 'rgba(84, 27, 7, 0)');
      c.fillStyle = shadow;
      c.fillRect(edge - 30, 88, 60, 60);
    }
    c.restore();
    c.lineWidth = .8;
    c.strokeStyle = '#6e4a114a';
    c.stroke(body);
    drawLeaf(c);
  };
})();
