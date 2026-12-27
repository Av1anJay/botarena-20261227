function pixelTools(canvas, width, height) {
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.imageSmoothingEnabled = false;
  function rect(color, left, top, wide = 1, tall = 1) {
    context.fillStyle = color;
    context.fillRect(Math.round(left), Math.round(top), Math.round(wide), Math.round(tall));
  }
  function poly(color, ...points) {
    const levels = points.filter((_, index) => index % 2);
    for (let row = Math.min(...levels); row < Math.max(...levels); row++) {
      const cuts = [];
      for (let end = 0; end < points.length; end += 2) {
        const start = end || points.length;
        const top = points[start - 1];
        const bottom = points[end + 1];
        if ((top > row) !== (bottom > row)) {
          cuts.push(points[end] + (points[start - 2] - points[end]) * (row + 0.5 - bottom) / (top - bottom));
        }
      }
      cuts.sort((first, second) => first - second);
      for (let index = 0; index < cuts.length; index += 2) {
        const left = Math.round(cuts[index]);
        rect(color, left, row, Math.round(cuts[index + 1]) - left, 1);
      }
    }
  }
  function plate(color, left, top, wide, tall, bevel = 2) {
    rect(color, left + bevel, top, wide - bevel * 2, tall);
    for (let offset = 0; offset < bevel; offset++) {
      rect(color, left + offset, top + bevel - offset, wide - offset * 2, tall - (bevel - offset) * 2);
    }
  }
  function glow(color, left, top, radius) {
    const gradient = context.createRadialGradient(left, top, 0, left, top, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    rect(gradient, left - radius, top - radius, 2 * radius, 2 * radius);
  }
  function spark(color, left, top, radius = 2) {
    rect(color, left, top - radius, 1, radius * 2 + 1);
    rect(color, left - radius, top, radius * 2 + 1);
  }
  return { context, rect, poly, plate, glow, spark };
}

const paints = [
  ['#10475c', '#06797e', '#00b494', '#0ce3ad', '#74ffcc', '#caffeb', '#3effe5'],
  ['#392369', '#5439a6', '#7952db', '#a477ff', '#c6a0ff', '#ece0ff', '#ffcf4e'],
  ['#643053', '#aa314f', '#e64e58', '#ff7569', '#ffac82', '#fff4ad', '#ffbe45'],
  ['#185079', '#1f69c2', '#3697ff', '#55c9ff', '#9cedff', '#e0fffa', '#b3ff50'],
  ['#793926', '#bb6227', '#f28a26', '#ffb524', '#ffde5c', '#fffbb6', '#51e7ff'],
  ['#643178', '#983898', '#dd51c0', '#ff84dc', '#ffb6ec', '#fff1ff', '#fffd99']
];

function drawBot(canvas, model, side, portrait = false) {
  const { context, rect, poly, plate, glow } = pixelTools(canvas, portrait ? 48 : 76, portrait ? 37 : 76);
  const [deep, dark, mid, body, light, white, eyes] = paints[side ?? model];
  const ink = '#090c22';
  const steel = '#343754';
  const rim = '#687092';
  const shadow = '#191d37';
  const samurai = model === 1 || model === 5;
  if (portrait) context.translate(-16, -3);

  if (!portrait) {
    poly(ink, 22,48, 35,50, 38,62, 31,74, 11,74, 11,66, 17,59);
    poly(steel, 23,53, 34,55, 31,63, 19,63);
    poly(dark, 18,60, 30,61, 31,67, 29,71, 13,71, 13,67);
    poly(body, 17,62, 27,62, 22,68, 14,68);
    rect(light, 18,62,7,2);
    rect(deep, 13,69,16,2);
    rect(rim, 19,72,9);
    poly(ink, 36,51, 48,50, 54,57, 54,62, 62,66, 62,74, 39,74, 36,68, 39,62, 34,59);
    poly(steel, 37,56, 48,54, 52,59, 48,63, 42,62);
    poly(rim, 42,57, 50,56, 51,59, 43,60);
    poly(mid, 42,61, 52,60, 51,65, 56,66, 60,69, 60,71, 39,71);
    poly(body, 43,62, 52,61, 51,65, 42,66);
    rect(light, 45,62,6,2);
    rect(deep, 39,68,6,3);
    rect(white, 53,67,4,2);
    rect(rim, 43,72,15);
    plate(ink, 45,36,15,17,4);
    plate(steel, 47,38,11,12,3);
    plate(dark, 49,38,10,9,3);
    plate(light, 51,38,6,3,1);
    plate(ink, 52,40,17,17,4);
    plate(deep, 54,42,13,12,2);
    plate(body, 55,42,11,7,2);
    rect(light, 56,42,8,2);
    rect(white, 62,43,3,2);
    rect(mid, 56,47,9,3);
    rect(ink, 59,44,1,5);
    rect(ink, 63,45,1,4);
    rect(dark, 58,51,6,2);
    plate(ink, 20,34,32,24,5);
    poly(steel, 24,40, 50,40, 47,53, 41,57, 27,54);
    poly(deep, 27,40, 51,39, 48,49, 41,52, 32,49);
    poly(body, 29,40, 50,38, 49,45, 42,49, 34,46);
    poly(light, 34,42, 43,44, 50,40, 49,44, 42,47, 35,45);
    poly(ink, 39,44, 47,43, 43,48, 40,47);
    rect(eyes, 41,45,3,1);
    rect(ink, 33,51,12,2);
    rect(ink, 33,54,11,2);
    rect(rim, 39,50,5);
    rect(dark, 34,56,10,2);
    if (!samurai) {
      poly(ink, 26,30, 37,34, 27,44, 14,42, 3,45, 7,40, 0,36, 12,35, 6,30, 18,31);
      poly(dark, 29,34, 25,41, 15,40, 7,42, 11,39, 5,37, 18,37);
      poly(body, 29,33, 26,39, 16,37, 11,32, 20,33);
      rect(light, 16,34,9);
    }
    plate(ink, 14,38,20,17,5);
    plate(deep, 16,40,16,12,4);
    poly(mid, 16,46, 20,40, 29,40, 32,46, 24,49, 16,48);
    poly(body, 17,45, 21,40, 28,40, 30,44, 22,45);
    rect(light, 21,40,7,2);
    rect(ink, 18,47,6,2);
    rect(eyes, 19,47,4);
    plate(ink, 15,50,18,13,3);
    plate(steel, 17,51,14,10,3);
    plate(rim, 20,52,8,3,1);
    plate(ink, 19,53,17,12,3);
    plate(dark, 21,55,13,8,2);
    plate(body, 21,55,12,5,1);
    rect(light, 23,55,8,2);
    rect(white, 29,55,2);
    rect(deep, 23,59,2,4);
    rect(deep, 28,59,2,4);
  }

  if (!samurai && model !== 4) {
    poly(ink, 20,21, 13,6, 18,6, 26,19);
    poly(mid, 21,19, 15,7, 17,7, 24,19);
    plate(ink, 11,2,8,8,2);
    plate(light, 13,4,4,4,1);
    rect(white, 14,4,2,2);
  }
  if (samurai) {
    poly(ink, 47,14, 58,11, 62,3, 65,2, 65,15, 59,22);
    poly(mid, 53,15, 60,11, 63,6, 63,14, 59,19);
  }
  poly(ink, 17,17, 22,10, 31,6, 47,6, 54,8, 60,14, 63,23, 62,32, 56,39, 48,42, 31,42, 21,38, 17,31);
  poly(deep, 19,18, 24,11, 32,8, 46,8, 54,10, 59,15, 61,25, 60,31, 54,37, 46,40, 32,40, 21,35, 19,30);
  poly(mid, 19,17, 25,11, 32,8, 47,8, 54,10, 60,17, 60,25, 31,37, 22,31);
  poly(body, 25,16, 27,11, 33,8, 46,8, 54,10, 60,17, 60,22, 31,23);
  poly(light, 28,13, 34,8, 47,8, 54,10, 57,14, 49,11, 36,11);
  rect(white, 38,8,10,2);
  rect(white, 49,10,4,1);
  rect(light, 31,13,5,2);
  poly(dark, 20,17, 29,14, 36,21, 32,29, 21,28);
  if (samurai) {
    poly(ink, 16,25, 9,14, 9,4, 13,5, 19,12, 35,17, 40,26, 27,30);
    poly(mid, 18,23, 11,13, 11,7, 18,14, 33,18, 38,25, 27,27);
    poly(light, 12,9, 18,14, 32,18, 35,21, 20,17);
    poly(dark, 12,12, 20,18, 32,21, 28,25, 19,22);
    poly(ink, 36,8, 40,4, 48,4, 53,8, 51,17, 47,21, 42,19);
    poly(mid, 38,8, 41,6, 47,6, 51,9, 49,16, 46,18, 43,16);
    poly(light, 40,7, 47,6, 50,9, 48,15, 46,11);
  } else {
    poly(mid, 36,8, 40,8, 49,18, 45,19);
    poly(mid, 43,9, 46,9, 54,17, 51,17);
    rect(dark, 23,16,7,2);
  }
  poly(ink, 29,25, 35,19, 56,16, 61,17, 64,23, 64,30, 59,36, 48,39, 37,38, 30,33);
  poly(dark, 30,25, 35,20, 56,17, 60,18, 62,21, 42,25, 34,29);
  poly(shadow, 32,26, 36,22, 57,19, 60,20, 62,24, 61,31, 57,34, 43,37, 35,34);
  poly('#080f23', 35,27, 41,24, 61,21, 62,26, 61,31, 56,34, 43,36, 37,34);
  poly('#324059', 33,26, 37,22, 45,21, 38,28, 34,29);
  rect(rim, 38,22,4,1);
  if (samurai) {
    poly(eyes, 39,25, 44,26, 51,29, 49,32, 44,32, 40,29);
    poly(eyes, 54,28, 60,23, 60,28, 57,31, 54,31);
    rect('#fff8ca', 43,28,5,2);
    rect('#fff8ca', 56,27,3,2);
  } else {
    plate(eyes, 42,25,6,9,2);
    plate(eyes, 55,23,5,9,2);
    rect('#e6fff9', 43,26,3,5);
    rect('#e6fff9', 56,24,2,5);
  }
  glow(eyes + '40', 46,29,7);
  glow(eyes + '35', 57,27,6);
  poly(body, 36,36, 44,38, 53,37, 48,40, 39,40);
  rect(light, 46,38,5);
  plate(ink, 15,19,18,18,5);
  plate(deep, 17,21,14,14,4);
  plate(mid, 17,21,13,12,4);
  plate(body, 18,21,11,10,3);
  rect(light, 20,21,7,2);
  plate(ink, 20,24,8,8,2);
  plate(deep, 21,25,6,6,2);
  rect(light, 22,26,4,3);
  rect(white, 23,26,2);
  if (model === 2 || model === 4) {
    plate(ink, 28,5,23,7,2);
    plate(light, 30,6,19,4,1);
    rect(body, 36,3,8,3);
  }
  if (model >= 3) {
    poly(ink, 27,31, 41,35, 46,42, 32,40);
    poly(body, 31,34, 40,36, 43,40, 34,38);
    rect(ink, 35,36,4);
  }
}

function drawParcel(canvas) {
  const { rect, poly, glow, spark } = pixelTools(canvas, 54, 51);
  glow('#ffb31970', 27,26,26);
  poly('#471d30', 8,13, 28,5, 46,12, 46,36, 26,45, 8,36);
  poly('#fff2ac', 9,13, 28,6, 45,12, 45,35, 26,44, 9,35);
  poly('#ffbe3d', 10,14, 28,7, 44,13, 26,21);
  poly('#ef8931', 10,15, 26,22, 26,42, 10,34);
  poly('#ffb332', 11,16, 25,22, 25,40, 11,33);
  poly('#bc5321', 27,22, 44,14, 44,34, 27,42);
  poly('#e97d20', 28,22, 43,15, 43,32, 28,39);
  poly('#ffed99', 16,11, 21,9, 38,16, 38,24, 36,24, 34,27, 33,26, 33,18);
  poly('#d56d2c', 16,18, 34,9, 37,10, 19,19);
  poly('#fffabd', 12,24, 21,28, 21,34, 12,30);
  rect('#a94f26', 13,26,2);
  rect('#a94f26', 16,27,3);
  rect('#a94f26', 14,28,2);
  rect('#a94f26', 17,29,2);
  rect('#fff5aa', 40,28,1,4);
  rect('#fff5aa', 38,29,1,4);
  spark('#ffed89', 6,24,2);
  spark('#ffffca', 42,7,2);
  spark('#fffb9f', 50,30,1);
  spark('#fff9b4', 13,40,1);
}

function drawCity(canvas) {
  const width = 600;
  const { context, rect, poly, plate, glow, spark } = pixelTools(canvas, width, 160);
  const random = seededRandom(76423);
  const pick = count => Math.floor(random() * count);
  const sky = context.createLinearGradient(0, 0, 0, 119);
  const stops = ['#171b4c', '#373381', '#7954ae', '#e477a1', '#ffa277', '#ffd792'];
  stops.forEach((color, index) => sky.addColorStop(index / 5, color));
  rect(sky, 0,0,width,120);
  glow('#ff9673ab', 300,83,80);
  for (let index = 0; index < 158; index++) {
    const left = pick(width);
    const top = pick(57);
    if (index % 16 === 1) spark('#ffe3dc', left,top,1);
    else rect(index % 2 ? '#c6aeff' : '#ffffff60', left,top);
  }
  for (const [left, top] of [[230,19],[376,29],[161,37]]) {
    for (let offset = 0; offset <= 9; offset++) {
      rect(`rgba(255,217,207,${1 - offset / 10})`, left + offset * 2, top - offset, 2);
    }
  }
  for (let index = 0; index < 45; index++) {
    const left = pick(width);
    const top = 28 + pick(49);
    const length = pick(43) + 10;
    rect('#ffafbb63', left,top,length);
    rect('#ffacba48', left + 8,top - 1,length / 2);
    rect('#ffa1ad30', left + 12,top - 3,length / 3,2);
  }
  for (let offset = -29; offset <= 29; offset++) {
    if (offset > 2 && (offset + 2) % 5 === 0) continue;
    const half = Math.round(Math.sqrt(29 * 29 - offset * offset));
    rect(offset < 0 ? '#ffe6a5' : '#ffce88', 300 - half,83 + offset,half * 2);
  }
  for (let layer = 0; layer < 3; layer++) {
    const base = ['#97548c', '#483578', '#221f52'][layer];
    const wall = ['#bc6290', '#68448c', '#3a3070'][layer];
    const trim = ['#fa9f97', '#d672ac', '#82559f'][layer];
    let left = 0;
    while (left < width) {
      const wide = 5 + pick(9 + layer * 4);
      const horizon = Math.min(1, Math.abs(left + wide / 2 - 300) / 142);
      const top = Math.round(93 + layer * 9 - horizon * (29 + pick(41)) - pick(15));
      const edge = left < 300 ? left + wide - 3 : left;
      rect(base, left,top,wide,120 - top);
      rect(wall, edge,top,3,120 - top);
      rect(trim, left,top,wide);
      if (pick(3)) rect(base, left + 2,top - 3,wide / 2,3);
      if (!pick(3)) {
        const mast = 5 + pick(12);
        rect(base, left + 3,top - mast,1,mast);
        rect('#ff9e9a', left + 3,top - mast);
      }
      for (let row = top + 3; row < 114; row += layer + 3) {
        for (let column = left + 2; column < left + wide - 2; column += 3) {
          if (random() < 0.36) rect(pick(5) ? wall : trim, column,row,2,layer || 1);
        }
      }
      left += wide + pick(3);
    }
  }
  for (const flip of [false, true]) {
    context.save();
    if (flip) {
      context.translate(width, 0);
      context.scale(-1, 1);
    }
    const bright = flip ? '#ff86ed' : '#56edff';
    const neon = flip ? '#c452dd' : '#309cc5';
    const haze = flip ? '#a44dff77' : '#008ecb77';
    const facade = '#191b42';
    const ink = '#11142f';
    function tower(left, top, wide) {
      rect(ink, left,top,wide,120 - top);
      rect(facade, left + wide - 9,top,9,120 - top);
      rect('#67598f', left + wide - 1,top,1,110 - top);
      rect('#453970', left - 1,top,wide + 2,2);
      rect(facade, left + 3,top - 4,wide / 2,4);
      rect(ink, left + 5,top - 11,1,11);
      rect('#fa91c1', left + 5,top - 12,1,2);
      for (let row = top + 4; row < 113; row += 5) {
        rect('#252552', left + 1,row,wide - 11,2);
        for (let column = left + 2; column < left + wide - 2; column += 4) {
          if (random() > 0.46) rect([neon,'#9363be','#ffd590','#ff8bac','#55448b'][pick(5)], column,row,2,pick(2) + 1);
        }
      }
      rect(neon, left + wide - 4,top + 2,1,8 + pick(18));
    }
    tower(94,13,33);
    tower(133,flip ? 33 : 19,23);
    tower(166,flip ? 59 : 47,22);
    tower(207,74,19);
    tower(246,flip ? 83 : 88,17);
    glow(haze, 154,56,30);
    rect(ink, 149,36,14,34);
    rect(neon, 150,37,12,32);
    rect('#312958', 151,38,10,30);
    for (let index = 0; index < 3; index++) {
      const top = 41 + index * 9;
      rect(bright, 153,top,6);
      rect(bright, 153 + index,top,1,6);
      rect(bright, 157,top + 2,1,4);
      rect(bright, 152,top + 3,8);
      rect(bright, 154,top + 5,3);
    }
    rect(ink, 180,30,2,58);
    rect(ink, 177,36,8,2);
    rect(ink, 176,40,10,1);
    rect('#ffaaba', 180,29,2,1);
    for (let offset = 0; offset <= 67; offset++) {
      const curve = Math.sin(offset * Math.PI / 67);
      rect('#171536', 114 + offset,21 + offset * 0.24 + 14 * curve);
      rect('#171536', 114 + offset,24 + offset * 0.24 + 19 * curve);
    }
    for (let left = 127; left < 300; left += 25) {
      rect('#1d1841', left,100,2,15);
      rect('#57437c', left,101,2,1);
      rect('#ffb487', left,100,2,1);
    }
    rect('#15172f', 0,104,300,2);
    rect('#13142e', 0,111,300,4);
    rect('#342853', 0,113,300,2);
    rect('#25203e', 0,115,300,45);
    rect('#68518a', 0,115,300,1);
    for (let row = 117; row < 160; row += 2) {
      for (let index = 0; index < 16; index++) {
        rect(pick(2) ? '#43325d' : '#191932', pick(294),row,pick(10));
      }
    }
    for (let column = 0; column < 300; column += 49) {
      const end = column - (300 - column) * 0.53;
      poly('#100f28', column,115, column + 1,115, end + 2,160, end,160);
    }
    rect('#131329', 0,131,300,2);
    rect('#3a305b', 0,133,300);
    for (let index = 0; index < 7; index++) {
      const left = 138 + 19 * index;
      poly('#0e1025', left,137, left + 17,137, left + 10,142, left - 7,142);
      poly(neon, left,137, left + 12,137, left + 8,140, left - 4,140);
      rect(bright, left,137,11);
    }
    rect('#101027', 0,145,300,15);
    rect('#59466c', 0,146,300,2);
    rect('#262042', 0,149,300,3);
    rect(neon, 130,148,111,1);
    rect('#15142f', 130,149,110,3);
    for (let index = 0; index < 12; index++) rect('#342352', 137 + index * 9,154,5,3);
    plate('#15142e', 151,119,103,11,5);
    plate(neon, 154,119,97,9,4);
    plate('#312847', 156,119,93,7,3);
    plate('#131229', 164,120,79,5,2);
    rect(bright, 194,127,40);
    context.restore();
  }
  glow('#ffad4650', 300,99,28);
  plate('#211a37', 278,105,44,5,2);
  plate('#ff8232', 280,104,40,4,2);
  rect('#ffdc61', 285,105,30,2);
  rect('#fff3a6', 292,105,16,1);
  for (let index = 0; index < 24; index++) {
    rect('#ffde8c', 285 + pick(31),88 + pick(16),1,1 + pick(3));
  }
}
