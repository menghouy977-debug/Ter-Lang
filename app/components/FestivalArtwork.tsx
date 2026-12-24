import type { FestivalThemeId } from "../../config/festivalThemes";

export default function FestivalArtwork({
  theme,
}: {
  theme: FestivalThemeId;
}) {
  return (
    <svg
      aria-hidden="true"
      className={`festival-ribbon-art festival-ribbon-art--${theme}`}
      viewBox="0 0 1200 48"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {theme === "halloween" && (
        <>
          <path className="festival-web" d="M0 0v38M0 0h44M0 0l38 38M0 0l44 16M0 0l17 44M0 14h35M0 28h23" />
          <circle cx="112" cy="18" r="13" fill="#F6D991" opacity=".8" />
          <circle cx="118" cy="14" r="13" fill="#171328" />
          <g className="festival-fly">
            <path d="M180 12c-10-10-17-4-7 4-10 3-11 12-1 8l8-5 8 5c10 4 9-5-1-8 10-8 3-14-7-4Z" fill="#24172D" stroke="#E8B3E3" strokeWidth="1.5" />
          </g>
          <g className="festival-ghost">
            <path d="M226 15c0-10 19-10 19 0v22l-5-4-5 4-4-4-5 4V15Z" fill="#F7F1F1" opacity=".86" />
            <circle cx="232" cy="19" r="1.5" fill="#3B2A43" /><circle cx="239" cy="19" r="1.5" fill="#3B2A43" />
            <path d="M233 24q3 3 6 0" stroke="#A57E9D" strokeWidth="1.5" />
          </g>
          <g className="festival-fly">
            <path d="M918 10c-12-11-18-3-7 5-11 3-10 12 0 7l7-5 7 5c10 5 11-4 0-7 11-8 5-16-7-5Z" fill="#24172D" stroke="#E8B3E3" strokeWidth="1.5" />
          </g>
          <g className="festival-pumpkin">
            <path d="M1056 22c4-8 18-8 22 0 5-6 14-2 14 8 0 12-12 15-24 15s-24-3-24-15c0-10 8-14 12-8Z" fill="#F28C3F" stroke="#FFD28A" strokeWidth="1.5" />
            <path d="M1069 19q-2-8 4-10" stroke="#8E6338" strokeWidth="3" strokeLinecap="round" />
            <path d="m1060 28 5 3-5 3m18-6-5 3 5 3m-12 3 5-3 5 3" stroke="#3B243D" strokeWidth="2" strokeLinejoin="round" />
          </g>
          <path d="M1199 0v35m0-35h-40m40 0-38 34m38-18h-32m32 4h-24" stroke="#A58BB7" strokeWidth="1" opacity=".55" />
        </>
      )}
      {theme === "christmas" && (
        <>
          <path d="M0 12c80 12 130-12 210 2s124-4 185-8" stroke="#6C965B" strokeWidth="2" />
          {[18, 54, 91, 128, 165, 203, 242, 281, 320, 360].map((x, index) => (
            <circle className={`festival-light festival-light-${index % 4}`} key={x} cx={x} cy={14 + Math.sin(x) * 5} r="3" fill={["#F8CF6A", "#E77D79", "#A9D7A0", "#F2E7CA"][index % 4]} />
          ))}
          <g className="festival-tree">
            <path d="m131 12-13 12h8l-11 10h10l-13 11h38l-13-11h10l-11-10h8l-13-12Z" fill="#386044" stroke="#AEC78F" strokeWidth="1.2" />
            <path d="M128 43h6v5h-6z" fill="#9A6B43" />
            <path d="m131 8 2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4l2-4Z" fill="#F4D274" />
            <circle cx="124" cy="29" r="1.7" fill="#F4C968" /><circle cx="137" cy="34" r="1.7" fill="#E99291" />
          </g>
          <g className="festival-present">
            <path d="M176 33h22v14h-22z" fill="#C65F5C" stroke="#F0C67E" />
            <path d="M186 33v14m-10-9h22" stroke="#F3D28C" strokeWidth="2" />
            <path d="M186 33c-9-1-8-9-3-8 4 0 4 5 3 8Zm0 0c9-1 8-9 3-8-4 0-4 5-3 8Z" fill="#F3D28C" />
          </g>
          <g className="festival-santa">
            <circle cx="1067" cy="26" r="13" fill="#EBC8A5" />
            <path d="M1054 24c1-12 16-17 26-7l-4 3c-7-3-15 0-22 4Z" fill="#C75152" />
            <circle cx="1079" cy="18" r="4" fill="#F7F0E7" />
            <path d="M1056 31c4 3 18 3 22 0-2 11-18 13-22 0Z" fill="#F8F2E9" />
            <circle cx="1063" cy="25" r="1.3" fill="#3A2D2A" /><circle cx="1071" cy="25" r="1.3" fill="#3A2D2A" />
            <path d="M1056 42h24v6h-24z" fill="#B94749" /><path d="M1055 40h26v3h-26z" fill="#F3E9DD" />
          </g>
          <g className="festival-present">
            <path d="M1100 36h18v12h-18z" fill="#517A59" stroke="#E8C778" />
            <path d="M1109 36v12m-9-8h18" stroke="#E8C778" strokeWidth="2" />
          </g>
          <path d="m930 9 2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4l2-4Zm80 7 1.5 3h3l-2.5 2 1 3-3-1.5-3 1.5 1-3-2.5-2h3l1.5-3Z" fill="#F6D987" className="festival-twinkle" />
          {Array.from({ length: 10 }, (_, index) => (
            <circle className={`festival-snow-dot festival-snow-dot-${index % 5}`} key={index} cx={790 + index * 36} cy={index % 2 ? 8 : 25} r={index % 3 ? 1.5 : 2.2} fill="#FFF9ED" />
          ))}
        </>
      )}
      {theme === "water-festival" && (
        <>
          <path className="festival-river" d="M0 40q30-8 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0" stroke="#54C2D2" strokeWidth="2" opacity=".7" />
          <g className="festival-racing-boat">
            <path d="M25 35q92 11 214 0l-19 10q-84 7-174 0L25 35Z" fill="#794638" stroke="#E8C46E" strokeWidth="2" />
            <path d="M29 36q102 9 204 0" stroke="#F6D782" strokeWidth="2" />
            {[55, 87, 119, 151, 183].map((x) => (
              <g className="festival-rower" key={x}>
                <circle cx={x} cy="15" r="4" fill="#E7B792" />
                <path d={`M${x} 19v9m-5-5 5 3 5-3`} stroke="#F2D18A" strokeWidth="2" strokeLinecap="round" />
                <path d={`M${x - 3} 28h6`} stroke="#F4E2C2" strokeWidth="2" />
                <path d={`M${x + 5} 22l13 11`} stroke="#DEC78D" strokeWidth="1.5" />
              </g>
            ))}
            <path d="M25 35 15 29m224 6 9-7" stroke="#E8C46E" strokeWidth="2" />
            <path d="M117 32h17" stroke="#F2D18A" strokeWidth="2" />
          </g>
          <g className="festival-racing-boat festival-boat-second">
            <path d="M896 35q92 11 214 0l-19 10q-84 7-174 0l-21-10Z" fill="#794638" stroke="#E8C46E" strokeWidth="2" />
            {[926, 958, 990, 1022, 1054].map((x) => (
              <g className="festival-rower" key={x}>
                <circle cx={x} cy="15" r="4" fill="#E7B792" />
                <path d={`M${x} 19v9m-5-5 5 3 5-3`} stroke="#F2D18A" strokeWidth="2" strokeLinecap="round" />
                <path d={`M${x + 5} 22l13 11`} stroke="#DEC78D" strokeWidth="1.5" />
              </g>
            ))}
          </g>
          <path d="M0 47q25-7 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0" stroke="#A6E5E8" opacity=".65" />
          <path d="M1162 8v22m-8-18h16m-14-5 12 25m0-25-12 25" stroke="#F2D18A" strokeWidth="1.5" />
        </>
      )}
      {theme === "khmer-new-year" && (
        <>
          <path d="M0 0v34m0-34h58M0 0l50 34M0 10h40M0 20h28" stroke="#D8B576" strokeWidth="1.3" opacity=".75" />
          <g className="festival-lantern">
            <path d="M115 9h20l-3 5v18l-7 7-7-7V14l-3-5Z" fill="#E8AB5D" stroke="#FFE0A4" strokeWidth="1.5" />
            <path d="M119 17h12m-12 6h12m-11 6h10M125 39v7m-5 0h10" stroke="#8E533E" strokeWidth="1.5" />
            <path d="M125 4v5" stroke="#F7D88A" strokeWidth="1.5" />
          </g>
          <g className="festival-flower">
            <path d="M184 23c-8-14 1-18 6-5 6-13 14-7 7 5 14-4 17 6 2 8 8 12-2 17-9 5-7 12-17 7-8-5-14-2-12-12 2-8Z" fill="#F5B6C7" stroke="#FFE5C8" strokeWidth="1.2" />
            <circle cx="195" cy="27" r="4" fill="#F3D173" />
          </g>
          <g className="festival-flower festival-flower-second">
            <path d="M1040 23c-8-14 1-18 6-5 6-13 14-7 7 5 14-4 17 6 2 8 8 12-2 17-9 5-7 12-17 7-8-5-14-2-12-12 2-8Z" fill="#F3D178" stroke="#FFE9B5" strokeWidth="1.2" />
            <circle cx="1051" cy="27" r="4" fill="#D67882" />
          </g>
          <g className="festival-petal">
            <path d="M232 8q9 3 3 10-9-3-3-10Z" fill="#E8A6B4" />
            <path d="M930 14q8 3 3 9-8-3-3-9Z" fill="#F4D17C" />
          </g>
          <path d="M1164 0v34m0-34h36m-36 12h28m-28 11h20" stroke="#D8B576" strokeWidth="1.3" opacity=".75" />
        </>
      )}
      {theme === "pchum-ben" && (
        <>
          <g className="festival-temple">
            <path d="M35 44h160M52 39h126M67 31h96l-10 8H77l-10-8Z" fill="#7D668D" stroke="#DDC9EE" />
            <path d="M75 31q40-35 80 0M87 31q28-24 56 0M103 30q12-15 24 0" fill="#967DA5" stroke="#E4D4EF" strokeWidth="1.5" />
            <path d="M76 31v8m79-8v8m-42-8v8m-20-8v8" stroke="#E7D7EF" strokeWidth="2" />
            <path d="M112 44V35h16v9" fill="#392F45" stroke="#DCC9EA" />
            <path d="m71 26-8-7m96 7 8-7m-48-2V7" stroke="#E5D2F0" strokeWidth="1.5" />
          </g>
          <g className="festival-lotus">
            <path d="M228 40q-18-17 0-22 18 5 0 22Zm0 0q-29-8-15-20 15 3 15 20Zm0 0q29-8 15-20-15 3-15 20Z" fill="#DABDE9" stroke="#F5E9FA" />
            <path d="M207 42h42" stroke="#8AB28E" strokeWidth="2" />
          </g>
          <g className="festival-candle">
            <path d="M1036 30h10v15h-10z" fill="#F2E6C7" stroke="#E8D8AA" />
            <path className="festival-flame" d="M1041 29c-6-6 2-11 2-16 7 8 6 13-2 16Z" fill="#F2C671" />
            <path d="M1032 45h18" stroke="#D0B06F" strokeWidth="2" />
          </g>
          <g className="festival-lotus">
            <path d="M1092 40q-17-16 0-21 17 5 0 21Zm0 0q-26-8-14-19 14 3 14 19Zm0 0q26-8 14-19-14 3-14 19Z" fill="#C9A7DE" stroke="#EFE0F5" />
          </g>
          <circle className="festival-soft-glow" cx="1050" cy="22" r="25" fill="#D4B5E5" />
        </>
      )}
      {theme === "visak-bochea" && (
        <>
          <circle cx="130" cy="23" r="20" fill="#E9CA83" opacity=".16" />
          <g className="festival-dharma-wheel">
            <circle cx="130" cy="23" r="14" stroke="#F1D99B" strokeWidth="2" />
            <circle cx="130" cy="23" r="3" fill="#F1D99B" />
            {[0, 45, 90, 135].map((rotation) => (
              <path key={rotation} d="M130 9v28" stroke="#F1D99B" strokeWidth="1.3" transform={`rotate(${rotation} 130 23)`} />
            ))}
          </g>
          <g className="festival-lotus">
            <path d="M220 42q-20-20 0-26 20 6 0 26Zm0 0q-30-10-16-24 16 4 16 24Zm0 0q30-10 16-24-16 4-16 24Z" fill="#E9B8C6" stroke="#F8E2CD" />
            <path d="M194 44h52" stroke="#96B88F" strokeWidth="2" />
          </g>
          <circle className="festival-soft-glow" cx="1035" cy="21" r="29" fill="#F2D99A" />
          <g className="festival-lotus">
            <path d="M1045 42q-20-20 0-26 20 6 0 26Zm0 0q-30-10-16-24 16 4 16 24Zm0 0q30-10 16-24-16 4-16 24Z" fill="#E9B8C6" stroke="#F8E2CD" />
          </g>
          <path d="M0 42q40-10 80 0t80 0 80 0 80 0" stroke="#D5B96F" opacity=".6" />
        </>
      )}
      {theme === "meak-bochea" && (
        <>
          <g className="festival-temple">
            <path d="M36 44h156M54 38h120l-9 6H63l-9-6Z" fill="#807093" stroke="#E3D3EC" />
            <path d="M69 34q33-27 66 0M83 34q19-19 38 0M101 33q8-11 16 0" fill="#9C87AC" stroke="#E8DCF0" strokeWidth="1.5" />
            <path d="M70 34v9m64-9v9m-32-9v9" stroke="#E7D7EF" strokeWidth="2" />
          </g>
          <g className="festival-candle">
            <path d="M216 28h8v17h-8z" fill="#F1E2BD" />
            <path className="festival-flame" d="M220 28c-6-6 1-10 1-15 6 7 5 11-1 15Z" fill="#F4CC7D" />
            <path d="M211 45h18" stroke="#D3B776" strokeWidth="2" />
          </g>
          <g className="festival-lotus">
            <path d="M1070 41q-18-17 0-23 18 6 0 23Zm0 0q-26-8-14-20 14 3 14 20Zm0 0q26-8 14-20-14 3-14 20Z" fill="#DFC4EB" stroke="#F4E8FA" />
          </g>
          <circle className="festival-soft-glow" cx="1080" cy="19" r="26" fill="#E5D1F1" />
        </>
      )}
      {theme === "royal-ploughing-ceremony" && (
        <>
          <path d="M0 44q35-9 70 0t70 0 70 0 70 0" stroke="#85AA72" strokeWidth="2" />
          <g className="festival-ox">
            <path d="M74 24q10-10 25-2l10 5 10 1v13H74V24Z" fill="#9A684A" stroke="#E9C58C" strokeWidth="1.5" />
            <circle cx="104" cy="28" r="7" fill="#A87958" />
            <path d="M103 22q-9-13-14-7m22 8q10-12 15-7" stroke="#F3E4BB" strokeWidth="2" />
            <path d="M80 40v7m18-7v7m13-9 17 8m-30-14h2" stroke="#E8C78D" strokeWidth="2" />
            <circle cx="112" cy="27" r="1.2" fill="#271D1B" />
          </g>
          <path d="M133 36q18 5 31-4l-12 12" stroke="#D9B66F" strokeWidth="2" />
          <path d="M1040 43q12-5 24 0t24 0 24 0 24 0" stroke="#85AA72" strokeWidth="2" />
          <path d="M1097 39V13m0 9c-10-9-16-6-14 2 6 4 10 2 14-2Zm0 6c9-10 16-8 15 0-5 5-10 4-15 0Z" stroke="#C9D38A" strokeWidth="2" />
        </>
      )}
      {theme === "valentines-day" && (
        <>
          <g className="festival-rose">
            <path d="M130 18c-12-10-23 5-9 14l9 8 9-8c14-9 3-24-9-14Z" fill="#E77893" stroke="#FFD5DC" strokeWidth="1.5" />
            <path d="M130 40v7m0-3-8-5m8 6 8-6" stroke="#80A478" strokeWidth="2" />
            <path d="M130 19c-3 4 5 4 0 8-6-3-3-7 0-8Z" fill="#F9D39C" />
          </g>
          <g className="festival-heart-float">
            <path d="M194 11c-8-7-15 3-6 9l6 6 6-6c9-6 2-16-6-9Z" fill="#EFACC0" />
          </g>
          <g className="festival-rose">
            <path d="M1053 20c-11-9-21 5-8 13l8 7 8-7c13-8 3-22-8-13Z" fill="#E77893" stroke="#FFD5DC" strokeWidth="1.5" />
            <path d="M1053 40v7m0-3-8-5m8 6 8-6" stroke="#80A478" strokeWidth="2" />
          </g>
          {[930, 1000, 1112, 1150].map((x, index) => (
            <path className="festival-petal" key={x} d={`M${x} ${8 + index * 4}q10 3 3 10-10-3-3-10Z`} fill="#F0AFC2" />
          ))}
          <path d="M0 0c20 0 30 18 44 0M1200 0c-20 0-30 18-44 0" stroke="#D88199" opacity=".65" />
        </>
      )}
      {theme === "international-new-year" && (
        <>
          <g className="festival-firework">
            <circle cx="120" cy="22" r="4" fill="#FFE08A" />
            <path d="M120 3v10m0 18v12m-19-21h10m18 0h12M106 8l7 7m14 14 7 7m0-28-7 7m-14 14-7 7" stroke="#F5CF79" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g className="festival-firework festival-firework-second">
            <circle cx="216" cy="17" r="3" fill="#F5A9B6" />
            <path d="M216 4v7m0 13v7m-13-14h7m12 0h7m-22-9 5 5m10 10 5 5m0-20-5 5m-10 10-5 5" stroke="#F5A9B6" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <g className="festival-firework">
            <circle cx="1050" cy="19" r="4" fill="#FFE08A" />
            <path d="M1050 1v10m0 16v12m-18-20h9m18 0h10m-32-13 7 7m13 13 7 7m5-27-7 7m-13 13-7 7" stroke="#F5CF79" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g className="festival-firework festival-firework-second">
            <circle cx="1144" cy="15" r="3" fill="#A6DAE0" />
            <path d="M1144 3v7m0 11v7m-12-13h7m11 0h7m-21-8 5 5m10 10 5 5m1-20-5 5m-10 10-5 5" stroke="#A6DAE0" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          {Array.from({ length: 16 }, (_, index) => (
            <rect className={`festival-confetti festival-confetti-${index % 4}`} key={index} x={340 + index * 34} y={index % 2 ? 7 : 34} width="4" height="7" rx="1" fill={["#F2C972", "#E8849B", "#8BC9CC", "#B6A1D4"][index % 4]} />
          ))}
        </>
      )}
    </svg>
  );
}
