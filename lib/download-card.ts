import { formatDate, type DatePlan } from './date-model';

export type CardImage = {
  blob: Blob;
  dataUrl: string;
  filename: string;
};

export async function buildCardImage(plan: DatePlan): Promise<CardImage> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1450;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  const bg = ctx.createLinearGradient(0, 0, 1080, 1450);
  bg.addColorStop(0, '#f1cbd8');
  bg.addColorStop(0.6, '#f4f3eb');
  bg.addColorStop(1, '#c7e8c9');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1450);
  const round = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string,
  ) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };
  round(107, 97, 890, 1290, 52, '#000000');
  round(95, 85, 890, 1290, 52, '#ffffff');
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#000000';
  const title = '😊真开心！～你没有拒绝';
  let titleFontSize = 70;
  ctx.font = `900 ${titleFontSize}px system-ui`;
  while (ctx.measureText(title).width > 790 && titleFontSize > 1) {
    titleFontSize -= 1;
    ctx.font = `900 ${titleFontSize}px system-ui`;
  }
  ctx.fillText(title, 540, 254);
  ctx.fillStyle = '#615961';
  ctx.font = '500 36px system-ui';
  ctx.fillText('我会准时来接你', 540, 326);

  round(161, 416, 770, 740, 32, '#000000');
  round(155, 410, 770, 740, 32, '#ffffff');
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3;
  ctx.stroke();
  const field = (
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
  ) => {
    round(x, y, width, height, 22, color);
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  field(179, 434, 351, 218, '#ffffff');
  field(550, 434, 351, 218, '#ffffff');
  field(179, 672, 722, 188, '#ffffff');

  ctx.textAlign = 'left';
  ctx.font = '600 23px system-ui';
  ctx.fillStyle = '#a55c80';
  ctx.fillText('DATE', 207, 478);
  ctx.fillText('TIME', 578, 478);
  ctx.fillText('MENU', 207, 716);

  const [dateText, weekday] = formatDate(plan.date).split(' · ');
  ctx.fillStyle = '#393039';
  ctx.font = '700 45px system-ui';
  ctx.fillText(dateText, 207, 548);
  ctx.fillStyle = '#91858c';
  ctx.font = '500 26px system-ui';
  ctx.fillText(weekday ?? '', 207, 594);
  ctx.fillStyle = '#393039';
  ctx.font = '700 68px Georgia';
  ctx.fillText(plan.time, 578, 568);
  ctx.font = '600 40px system-ui';
  ctx.fillText(plan.vibe === '吃点好吃的' ? plan.food : plan.vibe, 207, 791);

  ctx.fillStyle = '#91858c';
  ctx.font = '500 24px system-ui';
  ctx.fillText('给你的小暗示', 179, 955);
  ctx.font = '600 27px system-ui';
  let tagX = 179;
  let tagY = 981;
  for (const signal of plan.signals) {
    const tagWidth = ctx.measureText(signal).width + 36;
    if (tagX > 179 && tagX + tagWidth > 901) {
      tagX = 179;
      tagY += 62;
    }
    round(tagX, tagY, tagWidth, 50, 18, '#fff0f6');
    ctx.fillStyle = '#b83270';
    ctx.fillText(signal, tagX + 18, tagY + 34);
    tagX += tagWidth + 12;
  }

  const heartSizes = [22, 32, 44, 32, 22];
  const heartGap = 20;
  const heartsWidth =
    heartSizes.reduce((sum, size) => sum + size, 0) +
    heartGap * (heartSizes.length - 1);
  let heartX = (1080 - heartsWidth) / 2;
  ctx.fillStyle = '#ff69b4';
  for (const size of heartSizes) {
    const x = heartX;
    const y = 1230 - size / 2;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.5, y + size * 0.9);
    ctx.bezierCurveTo(
      x + size * 0.38, y + size * 0.78,
      x, y + size * 0.5,
      x, y + size * 0.28,
    );
    ctx.bezierCurveTo(
      x, y + size * 0.02,
      x + size * 0.33, y - size * 0.03,
      x + size * 0.5, y + size * 0.21,
    );
    ctx.bezierCurveTo(
      x + size * 0.67, y - size * 0.03,
      x + size, y + size * 0.02,
      x + size, y + size * 0.28,
    );
    ctx.bezierCurveTo(
      x + size, y + size * 0.5,
      x + size * 0.62, y + size * 0.78,
      x + size * 0.5, y + size * 0.9,
    );
    ctx.closePath();
    ctx.fill();
    heartX += size + heartGap;
  }
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Export failed'))),
      'image/png',
    ),
  );
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('Image preview unavailable'));
    reader.onerror = () => reject(new Error('Image preview unavailable'));
    reader.onabort = () => reject(new Error('Image preview cancelled'));
    reader.readAsDataURL(blob);
  });
  return { blob, dataUrl, filename: `我们的约会-${plan.date}.png` };
}

export async function downloadCard(plan: DatePlan) {
  const { dataUrl, filename } = await buildCardImage(plan);
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.hidden = true;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
