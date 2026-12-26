import { memo, useState } from "react";
import Image from "next/image";
import { art, type Item } from "../lib/model";
const colors = [
  ["#191614", "#eec174", "#90612b"],
  ["#8bb2bb", "#fff1cb", "#eb7847"],
  ["#e9debf", "#25231e", "#bb3120"],
  ["#101113", "#e6e5dd", "#67686d"],
  ["#a82c1b", "#ffdfa4", "#211615"],
  ["#273543", "#f9dfbf", "#de734b"],
  ["#182654", "#e9e6ee", "#92afe9"],
  ["#f19a48", "#271528", "#d34830"],
  ["#ece3cb", "#133f36", "#df5c31"],
  ["#231e27", "#efddd1", "#a09aa2"],
  ["#8a2f36", "#ffcf8d", "#321e33"],
  ["#e7d9c0", "#372521", "#bd352a"],
  ["#2d554d", "#ede9c9", "#f0a44c"],
  ["#22201f", "#f4d052", "#d83521"],
  ["#375481", "#e8d9ba", "#18202b"],
  ["#cfceb8", "#262d34", "#688389"],
];
const many = (n: number) => Array.from({ length: n }, (_, i) => i);
export function palette(x: Item) {
  if (x.notes?.startsWith("Tapa ocre"))
    return ["#b68138", "#281d18", "#e7bd79"];
  if (x.notes?.startsWith("Tapa clara"))
    return ["#f3e6c7", "#502922", "#ad7e46"];
  if (/purple|violeta/i.test(x.coverTitle))
    return ["#664f88", "#f4e6ff", "#9b68ad"];
  return colors[(x.shelfPosition - 1) % 16];
}
function Print({ x }: { x: Item }) {
  const i = x.shelfPosition - 1,
    k = (i + Math.floor(i / 16) * 5) % 12;
  const [bg, ink, pop] = palette(x);
  const artist = x.artist.toUpperCase(),
    title = x.coverTitle.toUpperCase();
  const line = (
    s: string,
    y: number,
    size: number,
    fill = ink,
    serif = false,
    width = 260,
  ) => (
    <text
      x="150"
      y={y}
      textAnchor="middle"
      fontFamily={serif ? "Georgia,serif" : "Arial, sans-serif"}
      fontSize={Math.min(size, 760 / s.length)}
      fill={fill}
      fontWeight={serif ? 400 : 900}
      textLength={Math.min(width, s.length * size * 0.71)}
      lengthAdjust="spacingAndGlyphs"
    >
      {s}
    </text>
  );
  return (
    <svg
      viewBox="0 0 300 300"
      aria-hidden
      style={{ background: bg }}
      fill={ink}
    >
      {k === 0 ? (
        <>
          {many(17).map((n) => (
            <ellipse
              key={n}
              cx="150"
              cy="161"
              rx={120 - n * 2}
              ry={47 + n * 3}
              transform={"rotate(" + n * 10 + " 150 161)"}
              stroke={ink}
              opacity=".6"
              strokeWidth=".75"
              fill="none"
            />
          ))}
          {line(artist, 62, 73, ink, true)}
          <circle cx="150" cy="161" r="35" fill={bg} />
          {many(24).map((n) => (
            <path
              key={n}
              d="M150 124L153 158 150 169 147 158Z"
              transform={"rotate(" + n * 15 + " 150 161)"}
            />
          ))}
          {line(title, 282, 14, ink, true)}
        </>
      ) : k === 1 ? (
        <>
          <circle cx="158" cy="150" r="84" />
          {many(6).map((n) => (
            <path
              key={n}
              d={
                "M0 " +
                (112 + 23 * n) +
                " l35 -15 20 12 33 -21 50 49 36 -10 45 -33 35 9 46 -32 V300 H0Z"
              }
              fill={n < 2 ? pop : "#102735"}
              opacity={0.27 + n * 0.13}
              transform={n % 2 ? "translate(300 0) scale(-1 1)" : ""}
            />
          ))}
          {line(artist, 45, 30, ink, true)}
          {line(title, 66, 11)}
        </>
      ) : k === 2 ? (
        <>
          {line(title, 59, 55)}
          <circle cx="150" cy="163" r="90" fill={pop} />
          {i === 2 ? (
            <>
              <path d="M43 215Q58 200 62 154Q67 91 142 97Q211 99 219 169L258 197 257 208Z" />
              <path
                d="M140 202Q173 302 213 201"
                fill="none"
                stroke={ink}
                strokeWidth="6"
              />
              <path
                fill={bg}
                d="M142 119l6 17h18l-14 10 6 17-16-11-15 11 5-17-14-10h18Z"
              />
            </>
          ) : (
            <>
              {many(10).map((n) => (
                <circle
                  key={n}
                  cx="150"
                  cy="163"
                  r={81 - n * 6}
                  stroke={ink}
                  fill="none"
                  strokeWidth="4"
                />
              ))}
              <circle cx="150" cy="163" r="7" fill={bg} />
            </>
          )}
          {line(artist, 282, 12)}
        </>
      ) : k === 3 ? (
        <>
          {many(13).map((n) => (
            <path
              key={n}
              d="M197 4L66 166H145L91 295L239 130H158Z"
              fill="none"
              stroke={pop}
              strokeWidth="1"
              transform={"translate(" + (n - 6) * 5 + " 0)"}
            />
          ))}
          <rect x="12" y="93" width="276" height="116" fill={bg} />
          {line(artist, 174, 87)}
          {line(title, 199, 14)}
        </>
      ) : k === 4 ? (
        <>
          {many(36).map((n) => (
            <path
              key={n}
              d={"M150 168L127 " + (-30 - (n % 3) * 38) + "L153 68Z"}
              fill={n % 2 ? ink : pop}
              transform={"rotate(" + n * 10 + " 150 168)"}
            />
          ))}
          <circle cx="150" cy="168" r="107" fill={pop} />
          {line(artist, 174, 59)}
          {line(title, 205, 17)}
        </>
      ) : k === 5 ? (
        <>
          {many(20).map((n) => (
            <ellipse
              key={n}
              cx="150"
              cy="160"
              rx={142 - n * 4}
              ry={79 - n * 2}
              fill="none"
              stroke={ink}
              strokeWidth="1"
              transform={"rotate(" + (n - 10) * 2 + " 150 160)"}
            />
          ))}
          <circle cx="150" cy="160" r="57" fill={pop} />
          <circle cx="150" cy="160" r="34" fill={bg} />
          <circle cx="135" cy="145" r="10" />
          {line(artist, 42, 23, ink, true)}
          {line(title, 283, 29, ink, true)}
        </>
      ) : k === 6 ? (
        <>
          {many(11).map((n) => (
            <g key={n} transform={"rotate(" + n * 5 + " 150 153)"}>
              <rect x={n * 19 - 33} y="0" width="16" height="360" fill={pop} />
            </g>
          ))}
          {line(title, 182, 101)}
          {line(artist, 214, 19)}
        </>
      ) : k === 7 ? (
        <>
          {many(10).map((n) => (
            <circle
              key={n}
              cx="50"
              cy="253"
              r={212 - n * 19}
              fill={n % 3 === 0 ? ink : n % 3 === 1 ? pop : bg}
            />
          ))}
          <g transform="rotate(-42 150 150)">
            <rect x="14" y="103" width="272" height="88" fill={bg} />
            {line(artist, 143, 44)}
            {line(title, 180, 23)}
          </g>
        </>
      ) : k === 8 ? (
        <>
          {many(18).map((n) => (
            <ellipse
              key={n}
              cx="150"
              cy="92"
              rx="22"
              ry="59"
              fill={n % 2 ? ink : pop}
              transform={"rotate(" + 20 * n + " 150 151)"}
            />
          ))}
          <circle cx="150" cy="151" r="45" fill={bg} />
          <circle cx="150" cy="151" r="30" fill={pop} />
          {line(artist, 35, 31, ink, true)}
          {line(title, 288, 14)}
        </>
      ) : k === 9 ? (
        <>
          {many(32).map((n) => (
            <path
              key={n}
              d={
                "M0 " +
                (65 + n * 6) +
                " Q80 " +
                (0 + n * 9) +
                " 150 " +
                (126 + n * 3) +
                " T300 " +
                (76 + n * 6)
              }
              stroke={pop}
              fill="none"
              strokeWidth="2"
            />
          ))}
          {line(artist, 46, 29, ink, true)}
          {line(title, 280, 21, ink, true)}
        </>
      ) : k === 10 ? (
        <>
          <circle cx="150" cy="150" r="103" />
          {many(16).map((n) => (
            <rect
              key={n}
              y={142 + n * 7}
              width="300"
              height={1 + n * 0.35}
              fill={bg}
            />
          ))}
          <path d="M0 192L65 144 155 221 207 190 300 135V300H0Z" fill={pop} />
          {line(artist, 34, 24)}
          {line(title, 270, 30)}
        </>
      ) : (
        <>
          {many(9).map((n) => (
            <g key={n} transform={"translate(0 " + n * 29 + ")"}>
              {line(title, 35, 32, n === 4 ? pop : ink, true)}
            </g>
          ))}
          {line(artist, 287, 12)}
        </>
      )}
    </svg>
  );
}
export const Cover = memo(function Cover({
  x,
  large = false,
}: {
  x: Item;
  large?: boolean;
}) {
  const [bad, setBad] = useState("");
  const src = art(x)?.image;
  const full =
    large && src
      ? src
          .replace("/front-500", "/front-1200")
          .replace("/500x500-", "/1000x1000-")
      : src;
  const display = full === bad ? src : full;
  return (
    <div
      className="cover"
      title={
        src && bad !== src
          ? "Tapa de referencia"
          : "Diseño provisional · sin tapa confirmada"
      }
    >
      {display && bad !== src ? (
        <Image
          unoptimized
          src={display}
          alt=""
          width={500}
          height={500}
          loading={large ? "eager" : "lazy"}
          referrerPolicy="no-referrer"
          onError={() => setBad(display)}
        />
      ) : (
        <Print x={x} />
      )}
    </div>
  );
});
