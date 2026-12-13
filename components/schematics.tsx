import type { MapOfKind } from "@/lib/maps";

type Sketch = {
  // Corridors and room footprints use the board's 1000 × 800 coordinate system.
  lanes: string;
  rooms: string;
  details: string;
  obstacles: [x: number, y: number, width: number, height: number][];
  stairs: [x: number, y: number, angle: number][];
  labels: [text: string, x: number, y: number][];
};

// These diagrams emphasize the connections between named areas. They are original,
// single-plane sketches, not extracted game geometry or calibrated radars.
const sketches: Record<MapOfKind<"sketch">, Sketch> = {
  "nuke-lower": {
    lanes: "M468 116V221L369 320V440L475 546H645L739 452V319L627 207H468 M369 389H211V567H395L475 487 M739 387H830V603H684L620 539 M830 601V713H916 M302 567V694H157",
    rooms: "M354 61H624V177H354Z M405 250H698V483H405Z M160 496H393V634H160Z M676 511H868V633H676Z M399 494H615V609H399Z",
    details: "M414 305H688M414 430H688 M453 257V478M649 257V478 M448 502V604M565 502V604 M234 595H357 M781 525V611",
    obstacles: [[453,316,37,96],[620,316,30,96],[205,528,45,24],[723,594,50,21],[269,516,55,33],[793,407,23,48],[403,86,32,28],[559,86,32,28]],
    stairs: [[469,177,0],[843,712,90],[227,693,90]],
    labels: [["B",555,367],["Ramp ↑",495,121],["Decon",368,398],["Single",422,322],["Double",687,365],
      ["Control",510,553],["Tunnels",300,584],["Vents ↑",155,695],["Secret ↑",899,716],["Back halls",815,569]],
  },
  overpass: {
    lanes: "M487 121H649L742 214H856V324H727L640 237H474L383 161H201L117 245V470L235 585H422L512 676H699V532L786 445V335 M411 573L351 508V426L414 363V271L492 196 M252 578V409L339 322H408 M410 362H534V525H694 M537 409H670L729 331 M485 117V246 M150 212H296V330",
    rooms: "M382 60H597V237H413L382 204Z M670 175H895V320H670Z M133 490H361V623H205L133 552Z M580 614H814V750H580Z M608 423H818V545H608Z",
    details: "M408 93H587 M446 147H593 M687 188V296H875 M748 185V303 M634 502H795 M173 534H336 M134 273V444 M265 426V482 M441 296V344",
    obstacles: [[392,121,71,26],[539,79,33,49],[540,179,73,28],[704,196,31,37],[772,266,53,28],[152,511,36,41],[334,458,28,37],[638,454,38,38],[718,635,69,34],[100,344,30,50]],
    stairs: [[536,461,0],[481,280,43],[699,576,0],[662,151,-45]],
    labels: [["A",494,184],["B",768,220],["CT Spawn",483,93],["Bank",384,115],["Long",119,281],
      ["Bathrooms",382,364],["Party",245,419],["Fountain",267,555],["Playground",393,587],
      ["Connector",534,392],["Short",692,360],["Monster",781,435],["Water",857,277],["T Spawn",684,699]],
  },
  train: {
    lanes: "M142 166H348L443 87H854V331L779 406V645H890 M256 166V346H479 M350 194V290H567 M259 259H167V526H374V634H672L782 531 M361 440H623 M343 527V362 M507 498V579 M625 489H842V603",
    rooms: "M63 92H294V243H63Z M385 251H895V486H385Z M314 549H724V708H314Z M807 541H951V718H807Z M125 360H267V581H125Z",
    details: "M388 285H890 M388 364H890 M388 451H891 M315 582H710 M315 661H719 M382 293H889 M382 372H889 M382 459H889 M315 590H721 M315 669H721 M220 137V221",
    obstacles: [[404,271,156,38],[672,269,133,40],[499,345,105,42],[739,346,107,40],[423,432,122,38],[636,432,97,38],[360,565,109,42],[541,566,135,40],[379,646,131,41],[615,646,86,40],[99,110,36,52],[807,610,47,37]],
    stairs: [[168,320,0],[345,474,0],[795,494,90]],
    labels: [["A",673,366],["B",555,648],["T Spawn",170,190],["Ivy",641,87],["Alley",857,192],["Main",365,345],
      ["Popdog",344,426],["B halls",194,452],["Upper",273,524],["Connector",678,494],["CT Spawn",873,674],["Back site",820,422]],
  },
  vertigo: {
    lanes: "M221 600V325H146V179H383V308H529V176H796V317H610V456H838V629L753 714H460L354 608H230 M222 603H386V417H483V308 M482 417H572 M478 706V543H650 M653 550H781L837 496 M650 544V459 M287 181V323",
    rooms: "M84 60H329V276H84Z M432 111H665V244H432Z M559 293H765V454H559Z M622 382H912V547H622Z M118 515H303V718H118Z M313 341H510V450H313Z",
    details: "M97 77H311V159 M103 255H297 M638 400H886V512 M148 572H282 M442 171H639 M720 388V520 M854 523V614L765 700",
    obstacles: [[111,92,67,43],[246,83,60,55],[105,196,38,56],[231,216,54,34],[450,136,35,53],[360,346,31,57],[598,323,57,38],[739,398,63,39],[802,455,71,45],[627,479,44,45],[146,541,40,47],[253,652,35,48],[628,691,56,30]],
    stairs: [[221,396,0],[384,492,0],[548,709,90],[797,258,0]],
    labels: [["A",714,464],["B",201,164],["CT Spawn",572,174],["T Spawn",198,622],
      ["B Stairs",226,451],["Mid",447,394],["Top Mid",411,299],["Elevator",663,323],
      ["Bridge",387,576],["A Ramp",795,664],["Short",678,554],["Crane",888,415],["Ladder",478,545]],
  },
  office: {
    lanes: "M155 674V341L272 227H428V98H739V267H515V452H867 M188 568H376V310H517 M339 229V318H738 M691 316V456 M868 451V176H760 M332 574H587V459 M154 685H436V578",
    rooms: "M68 577H277V740H68Z M72 311H275V581H72Z M285 166H420V280H285Z M628 140H922V310H628Z M717 367H945V533H717Z M468 45H636V171H468Z M307 472H456V624H307Z",
    details: "M98 346H234V538H98Z M172 594V649 M305 189H375 M649 170H892 M734 401H919V502 M626 284V241 M675 285V236 M825 216V302 M531 427H655",
    obstacles: [[99,616,60,31],[104,375,39,66],[210,480,45,47],[460,83,36,29],[579,57,39,29],[735,146,69,38],[827,265,54,29],[848,416,58,32],[737,482,64,28],[536,277,71,22],[349,487,74,31]],
    stairs: [[184,307,45],[379,433,0],[291,576,90]],
    labels: [["CT Spawn",165,683],["Rescue",230,613],["Garage",166,473],["Front Yard",376,553],
      ["Long Hall",550,118],["Side Hall",543,323],["Main Hall",375,374],["Front Office",534,460],
      ["Kitchen",846,202],["T Spawn",719,245],["Paper",768,416],["Projector",867,482],["Snowman",345,222]],
  },
  italy: {
    lanes: "M433 674H258L131 547V331L218 244H417L524 137H707 M377 673V484L489 371V172 M401 530H641V410L748 303V142H571 M553 677H796L878 595V368L787 280H717 M165 467H385 M388 479H523L633 369 M650 487H782L876 581 M315 241V119H546",
    rooms: "M301 602H569V746H301Z M672 490H918V673H672Z M391 297H563V424H391Z M502 49H806V216H502Z M223 171H364V298H223Z M81 390H233V577H81Z M584 310H737V446H584Z",
    details: "M102 405H218 M367 617V729 M418 319H537V400 M520 60H787V204 M592 140H673 M701 508H883V654 M141 365V280 M243 183V285",
    obstacles: [[121,431,67,38],[202,221,41,37],[453,384,58,30],[519,64,53,50],[710,76,67,39],[613,402,46,26],[693,532,82,42],[811,506,64,52],[795,599,68,43],[459,646,53,28],[316,712,60,23]],
    stairs: [[379,562,0],[485,254,0],[766,315,45],[303,464,90]],
    labels: [["CT Spawn",403,687],["Rescue",505,708],["T House",609,104],["T Spawn",702,160],["T Tunnel",354,118],
      ["Long",145,510],["Cellar",285,255],["Apartments",474,351],["Mid",502,487],["Market",805,584],["Short",669,352],["Alley",867,434]],
  },
};

export function Schematic({ id, preview }: { id: MapOfKind<"sketch">; preview: boolean }) {
  const { lanes, rooms, details, obstacles, stairs, labels } = sketches[id];
  return <g strokeLinejoin="bevel" strokeLinecap="square">
    {[86, 74, 69, 56].map((width, i) => {
      const color = ["#191d22", "#9aa0a8", "#2a2e34", "#454c54"][i];
      return <g key={width} stroke={color}>
        <path d={lanes} strokeWidth={width} fill="none" />
        <path d={rooms} strokeWidth={width - 53} fill={color} />
      </g>;
    })}
    <path d={details} stroke="#757b80" fill="none" strokeWidth="2" strokeDasharray="9 6" />
    {obstacles.map(([x, y, w, h]) => <g key={x + "-" + y} transform={`translate(${x} ${y})`}>
      <rect x="4" y="5" width={w} height={h} fill="#272c32" />
      <rect width={w} height={h} rx="2" stroke="#969da4" strokeWidth="2" fill="#30363c" />
      {id === "train" && w >= 100
        ? <g stroke="#727c86" strokeWidth="2" fill="#404950">
          <rect x="7" y="5" width={w - 14} height={h - 10} rx="4" />
          <path d={`M15 5v${h - 10}M${w - 15} 5v${h - 10}`} />
          <path d={`M23 ${h / 2}H${w - 23}`} strokeWidth={h - 22} strokeDasharray="3 7" />
        </g> : <path d={`M5 5L${w - 5} ${h - 5} M${w - 5} 5L5 ${h - 5}`} stroke="#5d666e" strokeWidth="3" />}
    </g>)}
    {stairs.map(([x, y, angle]) => <g key={x + "-" + y} transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M-31 -22H31V22H-31Z" fill="#30363e" stroke="#9fa4a8" strokeWidth="2" />
      <path d="M-30 -15H30M-30 -8H30M-30 -1H30M-30 6H30M-30 13H30" stroke="#626a73" strokeWidth="3" />
    </g>)}
    {labels.map(([text, x, y]) => {
      const site = text.length === 1;
      return <g key={text} transform={`translate(${x} ${y})`}>
        {site && <rect x="-47" y="-40" width="94" height="80" fill="#614634" stroke="#f59a51" strokeDasharray="9 5" strokeWidth="2.5" />}
        {!preview && <text dy=".35em" textAnchor="middle" fill={site ? "#ffb479" : "#f1f3f6"} fontSize={site ? 47 : 16}
          stroke={site ? "none" : "#20252c"} strokeWidth="4" paintOrder="stroke" fontWeight="bold" letterSpacing="1.25">{text.toUpperCase()}</text>}
      </g>;
    })}
  </g>;
}
