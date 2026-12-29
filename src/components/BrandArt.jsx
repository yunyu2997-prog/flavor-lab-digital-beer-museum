// 原创展览插图。用各自的建筑、器物与字形标识品牌，兼顾 30px 榜单与大幅展签。
const gold = '#F3CC79',
  ivory = '#FFF1CA',
  coal = '#121315'
function Word({
  children,
  x = 64,
  y,
  size = 13,
  width,
  fill = ivory,
  italic = false,
  font = 'Georgia, Times New Roman, serif',
  ...props
}) {
  return (
    <text
      x={x}
      y={y}
      fontFamily={font}
      fontSize={size}
      fontWeight="bold"
      fontStyle={italic ? 'italic' : 'normal'}
      textAnchor="middle"
      fill={fill}
      textLength={width}
      lengthAdjust={width ? 'spacingAndGlyphs' : undefined}
      {...props}
    >
      {children}
    </text>
  )
}
function Wheat({ x, y, rotate = 0, color = gold, scale = 1 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + rotate + ') scale(' + scale + ')'} fill={color}>
      <path d="M0 0Q-6 9 0 15Q6 9 0 0M-1 14H1V64H-1Z" />
      {[11, 21, 31, 41].map((i) => (
        <path
          key={i}
          transform={'translate(0 ' + i + ')'}
          d="M0 13Q-11 12-10 0Q0 5 0 13Q10 12 10 0Q1 4 0 13"
        />
      ))}
    </g>
  )
}
function Crown({ x = 64, y = 28, scale = 1 }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'}
      fill={gold}
      stroke="#7E421C"
      strokeWidth="1.4"
      strokeLinejoin="round"
    >
      <path d="M-30-14-16-6-14-19-6-10 0-25 7-10 16-19 17-6 30-14 24 3H-24Z" />
      <rect x="-24" y="4" width="48" height="6" rx="2" fill={ivory} />
      <path d="M0-10 5-4 0 1-5-4Z" fill="#A11826" />
      {[-30, -14, 0, 16, 30].map((x) => (
        <circle key={x} cx={x} cy={x === 0 ? -25 : Math.abs(x) === 30 ? -14 : -19} r="2.7" />
      ))}
    </g>
  )
}
function Urquell() {
  return (
    <>
      <path
        fill="#991B24"
        stroke={gold}
        strokeWidth="3"
        d="M7 100V46L20 37V25L36 24Q64-12 93 24L108 25V37L121 46V100L98 110Q64 137 31 110Z"
      />
      <path
        fill="none"
        stroke="#E8844E"
        strokeWidth="2"
        d="M12 95V49L25 40V29H39Q64-5 89 29H103V40L116 49V95"
      />
      <g fill={ivory}>
        <path d="M19 66V42H29V34H42V66H36V53A5 5 0 0 0 26 53V66ZM86 66V34H99V42H109V66H102V53A5 5 0 0 0 92 53V66Z" />
        <path d="M41 66V33Q64 10 87 33V66H79V53A15 15 0 0 0 49 53V66ZM24 33H45V29H24ZM83 33H104V29H83Z" />
      </g>
      <path d="M38 30Q64 3 90 30M14 67H114" fill="none" stroke={gold} strokeWidth="3" />
      <path d="M58 55 64 43 70 55V65H58Z" fill={gold} />
      <path d="M4 74Q64 56 124 74L121 96Q65 82 7 96Z" fill={ivory} stroke={gold} strokeWidth="3" />
      <Word y="86" fill="#79201D" size="21" italic width="95">
        Pilsner
      </Word>
      <Word y="105" size="16" italic width="66">
        Urquell
      </Word>
      <Word y="119" size="12" width="31" fill={gold}>
        1842
      </Word>
    </>
  )
}
function Budvar() {
  return (
    <>
      <path
        d="M11 28Q37 31 64 16Q88 31 117 28V72Q115 106 64 124Q11 105 11 72Z"
        fill="#731328"
        stroke={gold}
        strokeWidth="4"
      />
      <path
        d="M17 35Q43 36 64 23Q84 36 111 35V70Q108 102 64 117Q17 102 17 70Z"
        fill="#BE202C"
        stroke="#F7DB99"
        strokeWidth="1.8"
      />
      <Crown y={25} scale={0.87} />
      <path
        fill={gold}
        d="M44 55V40L49 44 54 40V56H59V37L64 32 69 37V56H74V40L79 44 84 40V55ZM61 102H67V110H61Z"
      />
      <path d="M8 54H120L117 83Q64 93 11 83Z" fill="#83172A" stroke={gold} strokeWidth="2.6" />
      <Word y="78" size="25" width="98" italic>
        Budvar
      </Word>
      <Word y="100" fill={ivory} size="12" width="55">
        1895
      </Word>
    </>
  )
}
function Asahi({ uid }) {
  return (
    <>
      <defs>
        <linearGradient id={uid} x1="0" x2=".22" y1="0" y2="1">
          <stop stopColor="#FFFFFF" />
          <stop offset=".44" stopColor="#A5ADB2" />
          <stop offset=".48" stopColor="#F8FCFF" />
          <stop offset=".94" stopColor="#939B9F" />
        </linearGradient>
      </defs>
      <path d="M4 42 34 11H124V89L94 117H4Z" fill="#111418" stroke="#BCC4CB" strokeWidth="3" />
      <g transform="rotate(-8 64 64)">
        <path d="M20 32H97L105 25H29Z" fill="#C32B29" />
        <path
          d="M5 82 33 39H51L41 82H29L32 70H23L15 82ZM28 62H35L39 46Z M67 50H55Q49 50 46 58L44 63 53 70 51 75H41L39 82H54Q59 82 61 77L65 67 55 60 57 57H64Z M73 51 89 48 81 80 71 83 72 77 66 83 61 80 67 58ZM73 59 69 74 76 65 78 56Z M94 41 105 38 100 54 107 49 112 53 104 82H95L101 60 97 62 91 82H82Z M115 54 124 51 116 82H107Z M118 42 125 39 123 48 115 51Z"
          fill={'url(#' + uid + ')'}
          fillRule="evenodd"
        />
        <Word x="62" y="98" size="11" width="84" fill="#D7DFE3" font="Arial,sans-serif" letterSpacing="1.7">
          SUPER DRY
        </Word>
      </g>
    </>
  )
}
function Sapporo() {
  return (
    <>
      <path d="M10 29 64 4 118 29V94L64 124 10 94Z" fill="#0E1012" stroke={gold} strokeWidth="3.5" />
      <path d="M16 33 64 11 112 33V91L64 117 16 91Z" fill="none" stroke="#AF8444" strokeWidth="1.4" />
      <path
        fill="#EFB442"
        stroke="#FFE6A5"
        strokeWidth="1.8"
        d="M64 16 75 41 102 44 81 62 87 88 64 74 41 88 47 62 26 44 53 41Z"
      />
      <path
        d="M64 16V55L53 41M102 44 64 55 75 41M87 88 64 55 81 62M41 88 64 55V74M26 44 64 55 47 62"
        fill="#B07A28"
      />
      <path d="M8 83H120L116 103H12Z" fill={coal} stroke={gold} strokeWidth="2" />
      <Word y="98" size="15" width="92" letterSpacing=".8">
        SAPPORO
      </Word>
      <Word y="114" size="9" fill={gold}>
        1876
      </Word>
    </>
  )
}
function Kirin() {
  return (
    <>
      <ellipse cx="64" cy="63" rx="56" ry="59" fill="#FBE8BE" stroke="#C29244" strokeWidth="3" />
      <ellipse cx="64" cy="63" rx="51" ry="54" fill="none" stroke="#BF3227" strokeWidth="2" />
      <g fill="#AA2A1D" stroke="#91321A" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M26 73Q21 60 33 50L47 40 33 39 40 33 27 32 46 24 52 28 56 18 71 27 59 28 77 35 66 38 83 47 68 49Q84 58 91 42L87 30Q108 41 98 58L108 51Q110 62 98 70L104 83 89 93 92 83 79 70 62 73 54 89 39 91 49 81 47 70Q29 78 24 87L17 81Z" />
        <path d="M34 30 17 42 23 49 37 43 46 47 48 38Z" />
        <path d="M44 26 32 18 45 21 49 15 50 23 63 12 59 23M31 68 18 62 27 51 27 59 39 61" />
      </g>
      <g fill="none" stroke="#F0BA59" strokeWidth="2.6" strokeLinecap="round">
        <path d="M47 35Q64 42 50 57Q43 65 36 66M50 31Q66 36 62 49Q51 64 59 70M64 53Q74 59 84 52M70 60 83 65 93 57M94 69 97 81M42 48Q22 59 38 59M25 43Q31 46 35 40" />
      </g>
      <circle cx="35" cy="35" r="2.6" fill="#FFF5DE" />
      <path d="M61 84Q73 78 77 89L68 87 68 91 58 91Z" fill="#B22419" />
      <Word y="108" fill="#882C1B" size="17" width="61">
        KIRIN
      </Word>
    </>
  )
}
function Tsingtao() {
  return (
    <>
      <path d="M8 35Q63-19 120 35V94Q64 143 8 94Z" fill="#00644B" stroke="#D7AE51" strokeWidth="3.5" />
      <circle cx="64" cy="54" r="39" fill="#FCE7B7" stroke="#F9F4DF" strokeWidth="3" />
      <g fill="#BF2D22">
        <path d="M64 14 69 25Q78 35 87 30L82 37 46 37 41 30Q51 34 59 25ZM51 39H77V46H51ZM60 46H68L96 50 89 56H40L32 50Z" />
        <path d="M44 57H84V68H44Z" />
      </g>
      <path d="M46 66 33 71H96L82 66M48 41H81M63 16V8" stroke="#7A261F" strokeWidth="2.6" />
      <path d="M50 60V67M60 60V67M70 60V67M79 60V67M57 40V46M69 40V46" stroke={ivory} strokeWidth="4" />
      <path d="M2 71Q64 59 126 71L122 94Q64 85 6 94Z" fill="#BC2721" stroke={ivory} strokeWidth="3" />
      <Word y="85" size="17" width="103" fill="#FFFBEF">
        TSINGTAO
      </Word>
      <path
        d="M28 98Q38 93 47 98T65 98T83 98T101 98M32 104Q41 99 50 104T68 104T86 104T98 104"
        fill="none"
        stroke="#9AD8C5"
        strokeWidth="2.6"
      />
      <Word y="114" size="9" fill={gold} width="24">
        1903
      </Word>
    </>
  )
}
function GreatLeap() {
  return (
    <>
      <path
        d="M12 7 110 5 122 16V113L114 120 15 122 6 113 5 23Z"
        fill="#AF2D20"
        stroke="#ECB677"
        strokeWidth="3.8"
      />
      <path d="M17 14H112V112H15V64M15 54V16" fill="none" stroke="#F6C998" strokeWidth="2" />
      <g fill="#FFF0C6" transform="rotate(-9 65 55)">
        <path d="M29 47V32L36 29 43 32V49ZM46 45V22L53 19 60 22V47ZM63 47V19L70 18 77 22 76 50ZM80 54V28L87 25 95 30 93 57 85 70 80 83H71L72 67 79 56Z" />
        <path d="M28 51 34 46 65 51 73 55 67 61 54 60 57 68 63 71 64 84H48L47 77 34 69Z" />
        <path d="M28 70Q26 83 47 87Q28 90 23 79M94 71Q90 80 83 89Q103 84 94 71" />
      </g>
      <Word y="106" size="18" width="78" font="KaiTi, SimSun, serif" fill="#FBE3BF">
        大跃啤酒
      </Word>
      <path d="M7 23 9 45M116 51 120 68M54 119H77" stroke="#94231B" strokeWidth="3" />
    </>
  )
}
function MasterGao() {
  return (
    <>
      <path
        d="M14 25Q18 8 44 8H84Q110 8 114 25L119 89 98 110 64 124 30 110 9 89Z"
        fill="#392117"
        stroke="#D59C42"
        strokeWidth="3"
      />
      <Wheat x="19" y="33" rotate={-16} scale={0.93} />
      <Wheat x="109" y="33" rotate={16} scale={0.93} />
      <rect
        x="40"
        y="14"
        width="48"
        height="75"
        rx="8"
        fill="#8F241A"
        stroke="#EDB954"
        strokeWidth="2.4"
        transform="rotate(4 64 51)"
      />
      <g transform="rotate(-6 64 55)">
        <Word y="55" fill="#FFDEA0" size="39" width="40" font="STKaiti,KaiTi,SimSun,serif">
          高
        </Word>
        <Word y="79" fill="#FFDEA0" size="21" width="37" font="STKaiti,KaiTi,SimSun,serif">
          大师
        </Word>
      </g>
      <Word y="103" fill={gold} size="13" width="73">
        MASTER GAO
      </Word>
      <path d="M55 110H73L64 115Z" fill={gold} />
    </>
  )
}
function Guinness() {
  return (
    <>
      <path
        d="M8 16Q64-7 120 16V99L106 111 64 124 22 111 8 99Z"
        fill="#080909"
        stroke="#AB8A4C"
        strokeWidth="2.5"
      />
      <g fill="none" stroke="#F0CB83" strokeWidth="2.1">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
          <path
            key={k}
            d={
              'M' +
              (45 + 6 * k) +
              ' ' +
              (32 + 6 * Math.sin(k * 0.7)) +
              'l' +
              (-5 - k * 1.22) +
              ' ' +
              (45 - k * 3 - 5 * Math.sin(k * 0.7))
            }
          />
        ))}
      </g>
      <path
        d="M36 89 34 79Q55 58 36 28L28 25 31 17 46 19Q74 41 90 19L100 17 93 29Q86 68 47 86L44 92Z M46 31Q59 52 44 77Q73 65 86 35Q68 46 46 31"
        fillRule="evenodd"
        fill="#C99948"
        stroke={gold}
        strokeWidth="1.5"
      />
      <path d="M35 22Q61 41 88 26M44 82Q84 64 91 28" fill="none" stroke="#FFEBAD" strokeWidth="2.8" />
      <Word y="104" size="16" width="94" letterSpacing=".3" fill="#FFFFFF">
        GUINNESS
      </Word>
      <Word y="115" size="9" fill={gold}>
        1759
      </Word>
    </>
  )
}
function Murphy() {
  return (
    <>
      <path
        d="M7 12 33 16 64 6 96 16 121 12 117 76Q113 106 64 124Q14 105 11 76Z"
        fill="#171618"
        stroke={ivory}
        strokeWidth="3"
      />
      <path d="M64 12 96 22 114 19 111 72Q107 100 64 116Z" fill="#A41F22" />
      <path
        d="M17 23 35 25 64 17 94 25 110 23Q108 93 64 111Q20 93 17 23Z"
        fill="none"
        stroke="#D8B16D"
        strokeWidth="2"
      />
      <g fill="#F9D598" stroke="#6D391F" strokeWidth="1.5">
        <path d="M37 38H91L86 50H42ZM42 29 53 25 61 36H42ZM64 23 72 34H64ZM77 28H86V36H77Z" />
      </g>
      <path d="M4 54 124 52 119 84 7 85Z" fill="#101116" stroke="#D5A458" strokeWidth="2.5" />
      <Word y="76" width="104" size="18" fill="#FFF6E1">
        MURPHY’S
      </Word>
      <Word y="97" size="10" width="59">
        IRISH STOUT
      </Word>
    </>
  )
}
function TreeHouse() {
  return (
    <>
      <circle cx="64" cy="64" r="60" fill="#103F31" stroke="#DEB767" strokeWidth="3" />
      <circle cx="64" cy="64" r="54" fill="none" stroke="#B49F61" strokeWidth="1.6" strokeDasharray="2 3" />
      <path
        d="M24 63Q12 52 25 44Q19 34 34 31Q34 20 48 23Q57 10 68 19Q80 12 87 25Q99 23 101 37Q115 41 106 56Q111 68 94 68Q84 78 73 64L64 65Q46 75 40 65Q28 70 24 63Z"
        fill="#C3A459"
      />
      <path d="M26 48 49 53 40 38 61 54 68 27 70 54 87 35 80 57 105 49 76 65 52 65Z" fill="#17402C" />
      <path d="M58 85 58 64 38 49 59 58 62 38 68 57 94 45 70 64 71 82 90 91H37Z" fill="#FADEA0" />
      <path d="M58 65 79 49 100 65H93V80H67V65" fill="#174132" stroke={gold} strokeWidth="2.7" />
      <path d="M76 65H85V76H76Z" fill={gold} />
      <Word y="104" size="15" width="78" letterSpacing=".6">
        TREE HOUSE
      </Word>
      <Word y="114" size="8" fill={gold}>
        BREWING
      </Word>
    </>
  )
}
function Sierra() {
  return (
    <>
      <path d="M6 44 31 12H97L122 44V98L94 116H34L6 98Z" fill="#1D593E" stroke="#DAC572" strokeWidth="3" />
      <path d="M13 44 36 18H92L115 44V89H13Z" fill="#F6D386" />
      <circle cx="77" cy="46" r="23" fill="#E9842D" />
      <path d="M16 46H112M13 54H115M13 62H115" stroke="#FFEDAF" strokeWidth="3" />
      <path fill="#204939" d="M10 73 40 31 55 45 65 26 87 49 93 40 118 71V83H10Z" />
      <path
        fill="#FFFAE6"
        d="M17 66 40 31 52 47 42 42 34 54 32 50ZM43 66 65 26 88 51 71 42 75 54 63 45 54 59 55 50ZM82 62 93 40 112 63 95 51Z"
      />
      <path d="M3 74Q64 50 125 74L120 103Q64 83 8 103Z" fill="#184C32" stroke={gold} strokeWidth="3" />
      <Word y="86" size="20" width="103" italic>
        SIERRA
      </Word>
      <Word y="102" size="15" width="76" fill={gold}>
        NEVADA
      </Word>
      <path d="M41 111H87" stroke={ivory} strokeWidth="2" />
    </>
  )
}
function Goose() {
  return (
    <>
      <path d="M13 21Q64-12 115 21V105Q64 139 13 105Z" fill="#962B28" stroke="#D2A65B" strokeWidth="4" />
      <ellipse cx="64" cy="64" rx="47" ry="54" fill="#782324" stroke="#F3DB93" strokeWidth="1.8" />
      <path
        d="M89 93Q74 75 79 54Q82 29 65 24Q50 18 40 31L30 49 55 47Q67 50 55 70L34 94Z"
        fill="#FFF8E4"
        stroke="#42231A"
        strokeWidth="3.2"
      />
      <path d="M40 31Q34 40 20 42Q17 44 20 51Q35 55 48 43Z" fill="#DE9B38" stroke="#43261C" strokeWidth="3" />
      <circle cx="52" cy="34" r="4.6" fill="#2F1F1B" />
      <circle cx="51" cy="33" r="1.45" fill="white" />
      <path
        d="M22 47 39 43M65 33Q72 42 66 53M45 88Q64 72 65 56"
        fill="none"
        stroke="#603C29"
        strokeWidth="2.5"
      />
      <path d="M7 82Q64 68 121 82L116 107Q64 94 12 107Z" fill="#8F2827" stroke="#F8D482" strokeWidth="2.8" />
      <Word y="95" size="16" width="96">
        GOOSE ISLAND
      </Word>
      <Word y="114" size="10" width="45" fill={gold}>
        CHICAGO
      </Word>
    </>
  )
}
function Rochefort() {
  return (
    <>
      <path
        d="M16 11H112V18H121V110H112V117H16V110H7V18H16Z"
        fill="#11264C"
        stroke="#E1B563"
        strokeWidth="3.2"
      />
      <path
        d="M25 17H103Q103 26 115 26V102Q103 102 103 111H25Q25 102 13 102V26Q25 26 25 17Z"
        stroke={gold}
        strokeWidth="1.7"
        fill="none"
      />
      <Word y="34" size="15" width="82" fill="#F0DCAD">
        ROCHEFORT
      </Word>
      <path d="M21 39H107M21 92H107" stroke="#C89749" strokeWidth="2" />
      <Word x="61" y="86" size="60" width="74" fill="#FFE4A1" font="Georgia,serif">
        10
      </Word>
      <Word y="105" size="11" width="70" fill={ivory} letterSpacing="1">
        TRAPPISTES
      </Word>
    </>
  )
}
function Chimay() {
  return (
    <>
      <path
        d="M7 24 27 27 64 6 101 27 121 24V65Q121 102 64 124Q7 102 7 65Z"
        fill="#1E4584"
        stroke="#F4E4BA"
        strokeWidth="3.4"
      />
      <path
        d="M15 32 29 34 64 14 99 34 113 32V65Q114 96 64 117Q14 96 15 65Z"
        fill="#122C61"
        stroke="#5590C9"
        strokeWidth="2.7"
      />
      <path d="M54 23H74L70 38 86 34V51L70 47 74 63H54L58 47 42 51V34L58 38Z" fill="#F9F5E6" />
      <path
        d="M22 52Q29 43 37 52M91 52Q99 43 106 52M43 100Q65 94 85 100"
        fill="none"
        stroke={gold}
        strokeWidth="3"
      />
      <Word y="87" size="29" italic width="98" fill="#FFFFFF" font="Palatino Linotype, Georgia,serif">
        Chimay
      </Word>
      <Word y="111" size="9" width="29" fill={gold}>
        BLEUE
      </Word>
    </>
  )
}
function Westvleteren() {
  return (
    <>
      <path
        d={
          Array.from({ length: 84 }, (_, i) => {
            const t = (i * Math.PI) / 42,
              r = i % 4 === 1 || i % 4 === 2 ? 62 : 56
            return (
              (i ? 'L' : 'M') + (64 + r * Math.sin(t)).toFixed(2) + ' ' + (64 - r * Math.cos(t)).toFixed(2)
            )
          }).join('') + 'Z'
        }
        fill="#B88D3D"
        stroke="#EFCE76"
        strokeWidth="2.3"
      />
      <circle cx="64" cy="64" r="50" fill="#CCA44E" stroke="#926421" strokeWidth="3" />
      <circle cx="64" cy="64" r="44" fill="none" stroke="#FFE596" strokeWidth="2" />
      <Word y="84" size="59" width="64" fill="#F8DB85">
        12
      </Word>
      <Word y="81" size="59" width="64" fill="#634019">
        12
      </Word>
      <path d="M49 35H79M46 92H82" stroke="#846026" strokeWidth="2.8" />
    </>
  )
}
function Paulaner() {
  return (
    <>
      <circle cx="64" cy="64" r="60" fill="#163A68" stroke="#DFBD70" strokeWidth="4" />
      <circle cx="64" cy="61" r="41" fill="#F5D796" stroke="#FFF3C5" strokeWidth="2" />
      <path
        d="M17 52Q19 29 42 19M111 52Q109 29 86 19"
        fill="none"
        stroke="#F0C576"
        strokeWidth="4"
        strokeDasharray="2 4"
      />
      <path
        d="M34 87Q43 77 48 72L46 54Q40 25 65 23Q89 23 86 48L94 59 86 61 85 73 73 74 76 81 88 89Z"
        fill="#743621"
      />
      <path d="M58 44Q69 44 81 39L83 50 90 57 83 58 82 67 72 67 68 76 58 67Z" fill="#FFE5AF" />
      <path d="M47 47Q46 27 64 26Q81 27 81 35L57 40ZM44 82 54 65 72 82 57 76 64 88Z" fill="#A83F24" />
      <path d="M72 49 80 47M74 61H82" stroke="#4E2017" strokeWidth="2" />
      <path
        d="M12 82Q64 94 116 82L110 101Q64 126 18 101Z"
        fill="#132E5B"
        stroke="#F1C568"
        strokeWidth="2.2"
      />
      <Word y="103" size="16" width="87" fill="#FFF9EF">
        PAULANER
      </Word>
      <Word y="118" size="8" width="25" fill={gold}>
        1634
      </Word>
    </>
  )
}
function Franziskaner() {
  return (
    <>
      <ellipse cx="64" cy="64" rx="51" ry="60" fill="#A7391A" stroke="#E9AE4F" strokeWidth="3" />
      <ellipse cx="64" cy="64" rx="45" ry="53" fill="#F7D797" stroke={ivory} strokeWidth="2" />
      <path
        d="M43 101 33 70Q35 51 50 46Q37 31 48 21Q60 12 70 23Q74 29 72 40L69 48Q82 54 84 78L92 95Z"
        fill="#6C371E"
      />
      <path d="M46 32 65 27 69 36Q65 52 56 45L50 41ZM68 53Q51 55 44 47L40 55 56 67Z" fill="#FFF0CB" />
      <path d="M56 37H65M59 42H64" stroke="#5D3726" strokeWidth="2.3" />
      <g transform="rotate(15 82 59)">
        <path d="M76 44Q89 38 98 44L95 77H78Z" fill="#DB821E" stroke="#723A1A" strokeWidth="2.5" />
        <path d="M75 43Q75 33 84 37Q91 30 99 40L97 47H77Z" fill="#FFF9E1" />
        <path d="M79 67 63 73Q58 64 69 60L81 58Z" fill="#FCDBA6" stroke="#68301B" strokeWidth="3" />
      </g>
      <path d="M9 81Q65 70 119 81L117 106Q64 98 11 106Z" fill="#A43015" stroke="#F9BF54" strokeWidth="3" />
      <Word y="97" size="16" italic width="99" fill="#FFF2CC">
        Franziskaner
      </Word>
      <Word y="115" size="9" width="39">
        WEISSBIER
      </Word>
    </>
  )
}
function Weihenstephan({ uid }) {
  return (
    <>
      <defs>
        <pattern id={uid} width="24" height="33" patternTransform="skewX(16)" patternUnits="userSpaceOnUse">
          <rect width="24" height="33" fill="#FCF9EE" />
          <path d="M0 16.5 12 0 24 16.5 12 33Z" fill="#2E6FA1" />
        </pattern>
      </defs>
      <path d="M15 27H113V80Q107 108 64 123Q20 107 15 80Z" fill="#113B64" stroke="#F1D087" strokeWidth="4" />
      <path
        d="M22 35H106V76Q100 86 91 90H37Q25 86 22 76Z"
        fill={'url(#' + uid + ')'}
        stroke={gold}
        strokeWidth="2"
      />
      <Crown y={21} scale={0.74} />
      <path d="M4 48 124 48V68H4Z" fill="#12385E" stroke={gold} strokeWidth="2.5" />
      <Word y="63" size="16" width="111" fill="#FFFEF5">
        Weihenstephan
      </Word>
      <Word y="106" size="20" width="52" fill={gold}>
        1040
      </Word>
    </>
  )
}
function Cantillon() {
  return (
    <>
      <path
        d="M9 11 28 12 34 5H94L100 12 119 11V117H91L85 123H43L37 117H9Z"
        fill="#E6C36D"
        stroke="#F3DB9F"
        strokeWidth="3"
      />
      <path
        fill="none"
        stroke="#672D1B"
        strokeWidth="2.8"
        d="M16 19H38L43 12H85L90 19H112V111H85L78 117H50L43 111H16Z"
      />
      <Word y="32" size="17" width="84" fill="#773622" italic>
        Cantillon
      </Word>
      <g transform="rotate(-13 63 65)" stroke="#5E2F18" strokeWidth="3">
        <path d="M44 42Q64 36 84 42Q98 66 84 88Q64 96 44 88Q30 65 44 42Z" fill="#BC7436" />
        <ellipse cx="64" cy="43" rx="20" ry="6" fill="#E4B262" />
        <path d="M54 49Q44 68 54 90M74 49Q84 68 74 90M64 50V90" fill="none" strokeWidth="2" />
        <path d="M40 54Q64 62 88 54M40 76Q64 84 88 76" strokeWidth="6" fill="none" />
      </g>
      <path d="M21 44H29M21 50H29M100 90H107M100 84H107" stroke="#883B21" strokeWidth="3" />
      <Word y="107" width="76" size="12" letterSpacing="1" fill="#612D1D">
        BRUXELLES
      </Word>
    </>
  )
}
function Fonteinen() {
  return (
    <>
      <path
        d="M64 4 118 31V81L99 106 64 123 29 106 10 81V31Z"
        fill="#103E3B"
        stroke="#CCA960"
        strokeWidth="3"
      />
      <path
        d="M63 77V40C63 14 39 21 46 33M65 77V40C65 14 89 21 82 33"
        fill="none"
        stroke="#E5CD8B"
        strokeWidth="4"
      />
      <path
        d="M53 80V56Q46 28 26 45Q19 51 25 64M75 80V56Q82 28 102 45Q109 51 103 64"
        fill="none"
        stroke="#8DD4BF"
        strokeWidth="5"
      />
      <path
        d="M41 81Q27 46 38 52M87 81Q101 46 90 52M24 75Q36 86 64 86T104 75"
        fill="none"
        stroke={gold}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Word y="76" fill={ivory} size="33" width="22" stroke="#103E3B" strokeWidth="5" paintOrder="stroke">
        3
      </Word>
      <Word y="101" fill="#FFE3A2" size="15" width="77" letterSpacing=".2">
        Fonteinen
      </Word>
      <path d="M52 108Q64 113 76 108" fill="none" stroke="#66AD98" strokeWidth="3" />
    </>
  )
}
function Lindemans() {
  return (
    <>
      <ellipse cx="64" cy="64" rx="51" ry="60" fill="#721A35" stroke="#F3C779" strokeWidth="3" />
      <ellipse cx="64" cy="64" rx="45" ry="53" fill="#410E25" stroke="#D59B4C" strokeWidth="1.7" />
      {[1, -1].map((s) => (
        <g
          key={s}
          transform={s === 1 ? undefined : 'translate(128 0) scale(-1 1)'}
          fill="none"
          stroke="#E4B66A"
          strokeWidth="2.6"
        >
          <path d="M64 46C30 55 23 35 38 32 53 29 45 45 39 40M64 18Q43 18 49 30T64 45M64 81C28 72 24 92 38 96 51 102 49 84 40 88M64 110Q46 106 50 95L64 81" />
        </g>
      ))}
      <path d="M64 18Q47 36 64 44Q81 36 64 18M64 109Q50 97 64 85Q78 97 64 109" fill="#D99A53" />
      <path d="M4 51Q64 42 124 51L121 79Q64 70 7 79Z" fill="#852243" stroke={gold} strokeWidth="3" />
      <Word y="68" size="20" width="105" italic fill="#FFF2CD">
        Lindemans
      </Word>
    </>
  )
}
export const emblems = {
  urquell: Urquell,
  budvar: Budvar,
  asahi: Asahi,
  sapporo: Sapporo,
  kirin: Kirin,
  tsingtao: Tsingtao,
  'great-leap': GreatLeap,
  'master-gao': MasterGao,
  guinness: Guinness,
  murphy: Murphy,
  'tree-house': TreeHouse,
  sierra: Sierra,
  goose: Goose,
  rochefort: Rochefort,
  chimay: Chimay,
  westvleteren: Westvleteren,
  paulaner: Paulaner,
  franziskaner: Franziskaner,
  weihenstephan: Weihenstephan,
  cantillon: Cantillon,
  fonteinen: Fonteinen,
  lindemans: Lindemans,
}
