import { useId } from "react";
import s from "./EventBanner.module.css";

const gold = "#ffd592",
  ivory = "#fff2ce",
  coral = "#fe8495";
function Star({ x, y, r = 1 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r})`}>
      <path
        className={s.flash}
        style={{ animationDelay: -(x % 7) * 0.4 + "s" }}
        fill={ivory}
        d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10"
      />
    </g>
  );
}
function Flower({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${72 * i})`}
          d="M0 0C-22-17-5-33 6-23Q16-13 0 0"
          fill={ivory}
          stroke={gold}
        />
      ))}
      <circle r="7" fill="#ffa63d" />
    </g>
  );
}
function Lotus({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className={s.float}>
        <ellipse rx="47" ry="7" cy="5" fill="#1b6b61" />
        {[-75, 75, -41, 41, 0].map((a, i) => (
          <path
            key={a}
            d="M0 0Q-24-17 0-41Q24-17 0 0Z"
            transform={`rotate(${a})`}
            fill={["#d65480", "#d65480", "#ff8eab", "#ff8eab", "#ffccd3"][i]}
            stroke="#ffded2"
          />
        ))}
        <ellipse rx="12" ry="4" fill={gold} />
      </g>
    </g>
  );
}
function Firework({
  x,
  y,
  color,
  delay,
}: {
  x: number;
  y: number;
  color: string;
  delay: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={s.burst} style={{ animationDelay: delay + "s" }}>
        {Array.from({ length: 24 }, (_, i) => (
          <g
            key={i}
            transform={`rotate(${i * 15})`}
            fill={i % 2 ? gold : color}
          >
            <path
              d={i % 2 ? "M0 9L-1.4 37L1.4 37Z" : "M0 12L-1.5 52L1.5 52Z"}
            />
            <circle cy={i % 2 ? 42 : 58} r="2" />
          </g>
        ))}
      </g>
    </g>
  );
}
function Temple() {
  return (
    <g
      transform="translate(213 135)"
      fill="#482237"
      stroke={gold}
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d="M-85 12H85M-76 5H76M-65 0H65M-57 0V-31H57V0" strokeWidth="4" />
      {[-48, -29, 29, 48].map((x) => (
        <path key={x} d={`M${x} 0v-31`} strokeWidth="5" />
      ))}
      <path d="M-13 0V-21L0-33L13-21V0" fill="#f6a63d" />
      {[1, 0.75, 0.51].map((k, i) => (
        <g key={k} transform={`translate(0 ${-31 - i * 18}) scale(${k})`}>
          <path
            d="M-83-19Q-80 2-56-4Q-17-17 0-46Q17-17 56-4Q80 2 83-19Q80 5 65 7H-65Q-80 5-83-19Z"
            fill="#b84d35"
          />
          <path d="M-55 2Q-15-10 0-36Q15-10 55 2Z" fill="#7c2434" />
        </g>
      ))}
      <path d="M0-85L-4-91L0-116L4-91Z" fill={gold} />
    </g>
  );
}
function Garland() {
  return (
    <g>
      <path d="M5-3Q182 83 386-8" stroke={gold} strokeWidth="1.5" fill="none" />
      {Array.from({ length: 17 }, (_, i) => {
        const t = (i + 1) / 18;
        return (
          <path
            key={i}
            d="M-8 0H8L0 21Z"
            fill={[gold, "#fa6575", "#59d9cd", "#fd9847"][i % 4]}
            transform={`translate(${5 + 354 * t + 27 * t * t} ${-3 + 172 * t - 177 * t * t}) rotate(${24 - i * 3})`}
          />
        );
      })}
    </g>
  );
}
function Boat({
  x,
  y,
  small = false,
}: {
  x: number;
  y: number;
  small?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${small ? 0.63 : 1})`}>
      <g className={s.row}>
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i} transform={`translate(${i * 20 + 20} 0)`}>
            <circle cy="-19" r="5" fill={ivory} />
            <path
              d="M-6 1V-10Q0-18 6-10L10 1"
              fill={small ? "#65d8e5" : coral}
            />
          </g>
        ))}
        <path
          d="M-9-13Q52 9 189-5L221-30Q213 12 176 12H29Q4 12-9-13Z"
          stroke={gold}
          strokeWidth="3"
          fill={small ? "#1ea296" : "#cb394b"}
        />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i} transform={`translate(${i * 20 + 22} -8)`}>
            <path
              className={s.paddle}
              d="M0 0L-12 26"
              stroke={gold}
              strokeWidth="3"
            />
          </g>
        ))}
      </g>
    </g>
  );
}
export default function EventScene({ id }: { id: string }) {
  const uid = useId().replace(/:/g, "");
  const moon = [
    "halloween",
    "water",
    "pagoda",
    "pchum",
    "trip",
    "christmas",
  ].includes(id);
  const love = ![
    "khmer",
    "new-year",
    "chinese",
    "halloween",
    "water",
    "pagoda",
    "pchum",
    "trip",
    "christmas",
  ].includes(id);
  return (
    <svg
      className={s.scene}
      viewBox="0 0 380 180"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={uid + "light"}>
          <stop stopColor="#ffcf77" stopOpacity=".68" />
          <stop offset="1" stopColor="#ffb46a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={uid + "red"}>
          <stop stopColor="#ffb04e" />
          <stop offset=".68" stopColor="#ed4527" />
          <stop offset="1" stopColor="#9b1525" />
        </radialGradient>
        <linearGradient id={uid + "ring"} x2=".8" y2="1">
          <stop stopColor="#d38c40" />
          <stop offset=".35" stopColor="#fff4bb" />
          <stop offset=".6" stopColor="#e09235" />
          <stop offset="1" stopColor="#fff0b1" />
        </linearGradient>
      </defs>
      {Array.from({ length: 20 }, (_, i) => (
        <Star
          key={i}
          x={20 + ((i * 157) % 344)}
          y={13 + ((i * 43) % 138)}
          r={0.23 + (i % 4) * 0.16}
        />
      ))}
      {moon && (
        <g>
          <circle cx="257" cy="67" r="104" fill={`url(#${uid}light)`} />
          <circle cx="257" cy="67" r="43" fill="#ffdb95" />
          <circle cx="257" cy="67" r="39" stroke="#fff0be" fill="none" />
        </g>
      )}
      {id === "new-year" && (
        <>
          <Firework x={108} y={79} color="#8be8ff" delay={-1.4} />
          <Firework x={222} y={62} color="#ff8ac0" delay={-0.7} />
          <Firework x={315} y={110} color="#cbb3ff" delay={-2.2} />
          {Array.from({ length: 24 }, (_, i) => (
            <g
              key={i}
              transform={`translate(${i * 16} ${158 - ((i * 19) % 32)})`}
            >
              <rect width="17" height="65" fill="#1a1534" />
              <path
                stroke={gold}
                strokeDasharray="3 6"
                strokeWidth="3"
                d="M5 7v35M12 16v22"
              />
            </g>
          ))}
        </>
      )}
      {id === "chinese" && (
        <>
          <path d="M0 0Q176 65 380 0" stroke={gold} fill="none" />
          {[90, 205, 313].map((x, i) => (
            <g
              key={x}
              transform={`translate(${x} ${i === 1 ? 32 : 23}) scale(${i === 1 ? 1 : 0.75})`}
            >
              <g className={s.swing} style={{ animationDelay: -i + "s" }}>
                <circle cy="60" r="82" fill={`url(#${uid}light)`} />
                <path d="M0 0V135" stroke={gold} strokeWidth="3" />
                <ellipse
                  cy="59"
                  rx="52"
                  ry="41"
                  fill={`url(#${uid}red)`}
                  stroke={gold}
                />
                {[17, 36].map((r) => (
                  <ellipse
                    key={r}
                    cy="59"
                    rx={r}
                    ry="41"
                    fill="none"
                    stroke={gold}
                    opacity=".75"
                  />
                ))}
                <path
                  d="M-19 18h38M-19 100h38M0 113v25"
                  stroke={gold}
                  strokeWidth="8"
                />
                <path
                  d="M0 41L13 59L0 77L-13 59Z"
                  fill="#a61b20"
                  stroke={gold}
                />
                <Star x={0} y={59} />
              </g>
            </g>
          ))}
        </>
      )}
      {id === "khmer" && (
        <>
          <Garland />
          <path d="M62 108Q83 173 198 152T387 126V188H62" fill="#169bae" />
          <path
            d="M124 112H283Q273 161 205 161T124 112Z"
            fill="#ce8039"
            stroke={ivory}
            strokeWidth="3"
          />
          <path
            d="M140 132Q205 155 267 132M123 111H284"
            stroke={gold}
            strokeWidth="8"
            fill="none"
          />
          <ellipse
            cx="204"
            cy="109"
            rx="79"
            ry="10"
            fill="#70e6ed"
            stroke={gold}
            strokeWidth="4"
          />
          <path
            className={s.float}
            d="M169 108Q173 85 125 69Q161 65 190 93Q196 78 184 58Q212 74 206 96Q233 61 280 69Q245 78 237 108Z"
            fill="#76e7f5"
            stroke="#cbfbff"
            strokeWidth="3"
          />
          {Array.from({ length: 14 }, (_, i) => (
            <g key={i} transform={`translate(${95 + i * 17} 105)`}>
              <circle
                className={s.drop}
                style={{ animationDelay: -i * 0.37 + "s" }}
                r={3 + (i % 4)}
                fill="#bbfcff"
              />
            </g>
          ))}
          <Flower x={112} y={131} />
          <Flower x={290} y={122} scale={1.25} />
          <Flower x={319} y={144} scale={0.72} />
        </>
      )}
      {id === "pagoda" && (
        <>
          <Temple />
          <Lotus x={108} y={156} scale={0.85} />
          <Lotus x={310} y={164} />
        </>
      )}
      {id === "pchum" && (
        <>
          {[120, 199, 282].map((x, i) => (
            <g key={x} transform={`translate(${x} ${i === 1 ? 53 : 88})`}>
              <circle r="65" fill={`url(#${uid}light)`} />
              <rect
                x="-13"
                y="6"
                width="26"
                height="86"
                rx="5"
                fill="#f7bd66"
              />
              <path
                className={s.flame}
                d="M0 5Q-19-2 1-33Q19 0 0 5"
                fill={ivory}
              />
            </g>
          ))}
          <Lotus x={120} y={154} />
          <Lotus x={200} y={165} scale={1.4} />
          <Lotus x={282} y={154} />
        </>
      )}
      {id === "water" && (
        <>
          <path d="M0 98H380V180H0Z" fill="#114468" />
          {Array.from({ length: 8 }, (_, i) => (
            <path
              className={s.glint}
              key={i}
              style={{ animationDelay: -i * 0.35 + "s" }}
              d={`M${213 + ((i * 19) % 27)} ${104 + i * 10}h${97 - 8 * i}`}
              stroke={gold}
              strokeWidth="3"
            />
          ))}
          <Boat x={72} y={104} small />
          <Boat x={110} y={142} />
        </>
      )}
      {id === "halloween" && (
        <>
          <g className={s.fly}>
            {[68, 142, 237].map((x, i) => (
              <path
                key={x}
                transform={`translate(${x} ${50 + (i % 2) * 21})`}
                fill="#190f26"
                stroke="#d889a4"
                d="M-31-9Q-13-11-6-1L-4-9L0-5L5-9L7 0Q17-12 31-9Q20-3 22 7Q9 3 0 15Q-8 3-22 7Q-21-4-31-9"
              />
            ))}
          </g>
          {[134, 223, 301].map((x, i) => (
            <g
              key={x}
              transform={`translate(${x} ${i === 1 ? 121 : 139}) scale(${i === 1 ? 1 : 0.65})`}
            >
              <path d="M0-34q-6-18 9-24" stroke="#8daf69" strokeWidth="9" />
              {[-24, 24, 0].map((a) => (
                <ellipse
                  key={a}
                  cx={a}
                  rx="31"
                  ry="40"
                  fill="#f58321"
                  stroke="#a63c1c"
                  strokeWidth="3"
                />
              ))}
              <path
                className={s.flash}
                fill="#ffef8d"
                stroke="#471226"
                strokeWidth="3"
                d="M-34-19L-11-8L-30-2ZM34-19L11-8L30-2ZM-33 7L-9 15V9H1V16L33 7Q0 52-33 7Z"
              />
            </g>
          ))}
        </>
      )}
      {id === "christmas" && (
        <>
          <path d="M0 166Q133 121 380 152V180H0" fill="#e5f6ff" />
          {[108, 283, 192].map((x, i) => (
            <g
              key={x}
              transform={`translate(${x} 150) scale(${i === 2 ? 1 : 0.63})`}
            >
              <path
                d="M0-125L-43-69H-27L-57-33H-33L-71 5H71L33-33H57L27-69H43Z"
                fill="#15725c"
                stroke="#bfeada"
                strokeWidth="4"
              />
              <path
                d="M-33-73Q0-47 33-73M-45-35Q0-13 45-35"
                fill="none"
                stroke={gold}
                strokeWidth="4"
              />
              <Star x={0} y={-123} r={1.6} />
              {[-35, 15, 27, -15, 0].map((p, j) => (
                <circle
                  key={p}
                  cx={p}
                  cy={-12 - j * 18}
                  r="5"
                  fill={j % 2 ? gold : coral}
                />
              ))}
            </g>
          ))}
        </>
      )}
      {id === "trip" && (
        <>
          <path d="M0 180L108 78L177 153L248 89L357 180Z" fill="#648e9c" />
          <path
            d="M70 116L108 78L146 119L116 106L105 120L96 107Z"
            fill="#ffedd1"
          />
          <path d="M0 180L136 121L199 159L304 99L380 161V180Z" fill="#163e51" />
          <path
            className={s.trail}
            d="M10 120Q103 32 158 83T211 58Q172 26 172 69T296 52"
            stroke={ivory}
            fill="none"
            strokeDasharray="6 6"
            strokeWidth="2"
          />
          <g className={s.fly}>
            <path
              d="M240 55L259 55L284 43L237 21L254 14L312 32Q354 15 350 30L311 53L279 96L263 99L279 65L244 73L225 46Z"
              fill="#fff1ce"
              stroke="#bf8753"
              strokeWidth="2"
            />
          </g>
        </>
      )}
      {love && (
        <>
          {id === "wedding" && (
            <>
              <path
                d="M101 180V104A99 99 0 0 1 299 104V180M113 180V104A87 87 0 0 1 287 104V180"
                fill="none"
                stroke={gold}
                strokeWidth="4"
              />
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <Flower
                  key={i}
                  x={200 + 94 * Math.cos((i * Math.PI) / 6)}
                  y={104 - 94 * Math.sin((i * Math.PI) / 6)}
                  scale={0.63}
                />
              ))}
            </>
          )}
          <g className={s.float}>
            {[175, 232].map((x) => (
              <circle
                key={x}
                cx={x}
                cy="106"
                r="43"
                stroke={`url(#${uid}ring)`}
                strokeWidth="10"
                fill="none"
              />
            ))}
            <path
              d="M203 68L172 38L186 24H220L234 38Z"
              fill="#a1d9e7"
              stroke={ivory}
              strokeWidth="2"
            />
            <path
              d="M172 38H234M186 24L203 68L220 24M194 38L203 24L213 38"
              stroke={ivory}
              fill="none"
            />
            <Star x={231} y={32} r={1.6} />
          </g>
          <Flower x={127} y={138} scale={0.8} />
          <Flower x={285} y={141} scale={0.8} />
        </>
      )}
      {(love || id === "christmas" || id === "pagoda") &&
        Array.from({ length: 16 }, (_, i) => (
          <g key={i} transform={`translate(${20 + ((137 * i) % 350)} 0)`}>
            <ellipse
              className={s.fall}
              style={{ animationDelay: -i * 0.61 + "s" }}
              rx={id === "christmas" ? 3 : 6}
              ry="3"
              fill={id === "christmas" ? ivory : coral}
            />
          </g>
        ))}
    </svg>
  );
}
