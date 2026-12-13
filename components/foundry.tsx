// The walkable floor and its interior walls share a contour, including the cutouts.
const outline = `
M66 110 H149 V82 H267 L306 121 H399 V69 H447 V36 H563 V61 H623 V96 H700 L739 57 H897 V92 H941 V240 H969 V355 H930 V438 H958 V548 L904 602 H838 V650 H746 V680 H634 V735 H571 V770 H406 V738 H341 V677 H276 L243 644 H130 V609 H64 V505 H35 V396 H65 V323 H31 V200 H66 Z
M298 121 V148 H370 V121 Z
M543 195 H610 V248 H585 V346 H541 V263 H489 V250 Z
M343 239 H399 V280 H445 V352 H400 V368 H351 V317 H327 V258 Z
M216 311 H262 V380 L222 420 V479 H273 V452 H299 V402 H319 V314 H298 V280 H216 Z
M111 322 H82 V400 H119 V360 Z
M406 509 V550 H443 V607 H491 V489 H448 Z
M582 458 H628 V418 L697 349 V329 H729 V401 L666 464 V529 H605 V506 H582 Z
M685 254 V302 H741 V281 H758 V254 Z
M854 279 H872 V346 H841 V368 L882 408 V491 H913 V362 H926 V345 H883 V277 H854 Z
M685 483 H738 V550 H701 V529 H685 Z
M240 520 H287 V588 H237 V563 H219 V536 H240 Z
M344 643 H396 V610 H369 V598 H337 V623 H315 V643 Z
M542 624 H639 V589 H620 V567 H575 V591 H542 Z
M417 121 H457 V96 H417 Z
`;

function Crate({ x, y, w = 34, h = w, angle = 0 }: { x: number; y: number; w?: number; h?: number; angle?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle} ${w / 2} ${h / 2})`}>
    <rect x="4" y="6" width={w} height={h} fill="#101315" opacity=".6" />
    <rect width={w} height={h} rx="1" fill="#30353a" stroke="#969ba0" strokeWidth="1.5" />
    <rect x="4" y="4" width={w - 8} height={h - 8} fill="#494f54" stroke="#22262a" />
    <path d={`M5 5L${w-5} ${h-5} M${w-5} 5L5 ${h-5}`} stroke="#262b30" strokeWidth="4" />
    <path d={`M5 5L${w-5} ${h-5} M${w-5} 5L5 ${h-5}`} stroke="#676e74" strokeWidth="1.5" />
  </g>;
}

function Steps({ x, y, angle = 0, width = 54 }: { x: number; y: number; angle?: number; width?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <rect width={width} height="36" fill="#31373b" />
    {[0, 6, 12, 18, 24, 30].map(top =>
      <path key={top} d={`M0 ${top}h${width}`} stroke="#686f75" strokeWidth="3" />)}
    <path d={`M0 -3V39M${width} -3V39`} stroke="#969ca1" strokeWidth="3" />
  </g>;
}

function Site({ x, y, name }: { x: number; y: number; name: string }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-63" y="-55" width="126" height="110" fill="#624532" />
    <rect x="-63" y="-55" width="126" height="110" fill="url(#hazard)" stroke="#ff9e59" strokeWidth="2.5" strokeDasharray="10 6" />
    <text y="22" textAnchor="middle" fill="#ffb479" fontWeight="900" fontSize="64">{name}</text>
  </g>;
}

function Tank({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle cx="4" cy="5" r="23" fill="#22262a" />
    <circle r="23" fill="#33383c" stroke="#939ba0" strokeWidth="2" />
    <circle r="17" fill="#494f55" stroke="#777e82" strokeDasharray="5 3" strokeWidth="3" />
    <circle r="7" fill="#25292d" stroke="#90969c" />
  </g>;
}

const labels = [
  ["CT SPAWN", 502, 85], ["B MAIN", 151, 449], ["A MAIN", 898, 516],
  ["GARAGE", 164, 588], ["T SPAWN", 487, 716], ["MID", 474, 395],
  ["BRIDGE", 438, 160], ["YARD", 543, 551], ["HALL", 282, 188],
  ["DOCKS", 755, 115], ["RAMP", 670, 583],
] as const;

export default function Foundry() {
  return <g fontFamily="Arial, sans-serif" aria-hidden="true" pointerEvents="none">
    <defs>
      <pattern id="wall" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="7" height="7" fill="#21252a" />
        <path d="M1 0V7" stroke="#32373b" strokeWidth="2" />
      </pattern>
      <pattern id="hazard" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0V13" stroke="#e78b45" strokeWidth="5" opacity=".32" />
      </pattern>
      <pattern id="tiles" width="41" height="41" patternUnits="userSpaceOnUse">
        <path d="M41 0H0V41" fill="none" stroke="#252b32" opacity=".42" strokeWidth="1.5" />
        <path d="M1 1h2" stroke="#adb4bc" opacity=".25" strokeWidth="2" />
      </pattern>
      <path id="floor" d={outline} fillRule="evenodd" />
      <clipPath id="inside"><path d={outline} clipRule="evenodd" /></clipPath>
    </defs>
    <g strokeLinejoin="round">
      <use href="#floor" fill="#161a1e" stroke="#0a0c0e" strokeWidth="22" />
      <use href="#floor" fill="#1c2024" stroke="#3b4146" strokeWidth="17" />
      <use href="#floor" fill="url(#wall)" stroke="#23272b" strokeWidth="14" />
      <use href="#floor" fill="#484e54" />
    </g>
    <g clipPath="url(#inside)">
      <path fill="#54595e" d="M25 67H289V309H24ZM635 52H950V288H635ZM321 367H585V506H321ZM345 656H634V778H345Z" />
      <path fill="#3b4148" d="M274 213H355V359H274ZM315 497H415V644H315ZM800 567V656H928V567ZM412 15H572V110H412ZM875 240H988V392H875Z" />
      <path fill="url(#tiles)" d="M0 0H1000V800H0Z" />
      <use href="#floor" fill="none" transform="translate(5 8)" stroke="#101419" strokeWidth="17" opacity=".46" />
      <use href="#floor" fill="none" stroke="#22272c" strokeWidth="10" />
      <g fill="none" stroke="#b1b5b4" strokeWidth="2" opacity=".5">
        <path d="M73 198H42V296H116M79 633H180V609M201 632H238L272 667H326M465 759V699H547V759M593 721V685H631M65 469H125V546H76M755 640H821V585H897L943 539V506H908M700 71H730V92H893M916 98V229H941M165 78V121H255M966 265H895V325H960M380 496H323V560" />
        <path strokeDasharray="7 7" d="M190 312V386L148 428V568M132 127H241M439 635V532L467 505M625 346L580 391H506M559 678H691L763 605M908 532H865V386L820 341V239M615 97V158H539" />
      </g>
      <g stroke="#272c31" strokeWidth="4" fill="none">
        <path d="M75 515H201L295 609V691M75 530H195L280 615V691M725 214H928M725 225H928M408 662H555M408 674H555" />
      </g>
      <path d="M75 522H198L287 612V691M408 668H555M725 220H928" stroke="#84898b" strokeWidth="12" strokeDasharray="3 9" opacity=".47" fill="none" />
    </g>
    <use href="#floor" fill="none" stroke="#adb4ba" strokeWidth="2.6" />
    <path d="M348 250H389V282H348ZM507 241L542 206H598V238H568V319H556V251H507ZM594 477H640V463L714 388V368L655 427V517H623V494H594ZM254 527H278V576H254ZM418 516H432V540H418Z" fill="url(#wall)" />
    <Site name="B" x={187} y={213} />
    <Site name="A" x={764} y={202} />
    <Steps x={347} y={147} angle={90} width={78} />
    <Steps x={489} y={249} angle={180} width={77} />
    <Steps x={609} y={248} width={67} />
    <Steps x={107} y={312} width={96} />
    <Steps x={298} y={476} angle={-90} width={49} />
    <Steps x={499} y={481} width={70} />
    <Steps x={684} y={645} angle={-45} width={72} />
    <Steps x={742} y={400} angle={-90} width={66} />
    <Steps x={350} y={650} width={50} />
    <Crate x={83} y={137} w={42} />
    <Crate x={91} y={180} w={33} />
    <Crate x={212} y={125} w={43} />
    <Crate x={238} y={231} w={34} />
    <Crate x={179} y={253} w={32} angle={-8} />
    <Crate x={148} y={286} w={24} />
    <Crate x={233} y={426} w={37} />
    <Crate x={79} y={559} w={37} />
    <Crate x={104} y={537} w={26} angle={9} />
    <Crate x={289} y={552} w={26} />
    <Crate x={352} y={388} w={37} />
    <Crate x={386} y={365} w={27} />
    <Crate x={555} y={431} w={29} angle={7} />
    <Crate x={495} y={598} w={38} />
    <Crate x={506} y={585} w={20} angle={-11} />
    <Crate x={619} y={109} w={28} />
    <Crate x={693} y={131} w={34} />
    <Crate x={814} y={205} w={40} h={50} />
    <Crate x={854} y={218} w={33} />
    <Crate x={874} y={113} w={41} />
    <Crate x={910} y={155} w={24} />
    <Crate x={839} y={295} w={25} angle={-9} />
    <Crate x={728} y={546} w={28} />
    <Crate x={872} y={529} w={45} />
    <Crate x={841} y={554} w={30} />
    <Tank x={76} y={253} />
    <Tank x={76} y={303} />
    <Tank x={386} y={693} />
    <Tank x={566} y={61} />
    <Tank x={692} y={438} />
    <Tank x={903} y={449} />
    <g fill="#e3e7ea" stroke="#272c31" strokeWidth="4" paintOrder="stroke" strokeLinejoin="round" textAnchor="middle" letterSpacing="2" fontSize="14" fontWeight="700">
      {labels.map(([text, x, y]) => <text key={text} x={x} y={y}>{text}</text>)}
    </g>
  </g>;
}
