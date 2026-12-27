import { useEffect, useRef, useState, type CSSProperties } from "react";
import rosterData, { normalizeWrestlerName } from "../RosterData";
import { TITLE_ICONS } from "../championships";
import { PHOTO_FACES } from "./photoFaces";
import { SHOWS, titleName, type PlannedMatch, type ShowKind } from "./planData";

// Match image for a planned RAW / Smackdown match. Uses a real graphic from
// /Images/Weekly/<RAW|SD>/<YYYY-MM-DD>/M<n>.webp when one exists; otherwise builds one
// from the competitors' roster photos (anyone not on the roster gets a silhouette).

/** Ignores spaces and punctuation too, so "Zelina Vega" still finds the roster's "ZelinaVega". */
const nameKey = (name: string) => {
  const key = normalizeWrestlerName(name);
  return key.replace(/[^\p{L}\p{N}]/gu, "") || key;
};

// Later entries win, so a real name always beats another team's alias.
const ROSTER_BY_NAME = new Map([
  ...rosterData["Tag Teams"].flatMap((team) => (team.aliases ?? []).map((alias) => [nameKey(alias), team] as const)),
  ...[...rosterData.ALL, ...rosterData["Tag Teams"]].map((w) => [nameKey(w.name), w] as const),
]);

type Competitor = { name: string; src?: string };

const findCompetitor = (raw: string): Competitor | null => {
  const name = raw.replace(/\(c\)/gi, "").trim();
  if (!name) return null;
  const found = ROSTER_BY_NAME.get(nameKey(name));
  return found ? { name: found.name, src: found.src || undefined } : { name };
};

/** "A & B vs C" -> [[A, B], [C]]. A side that is itself a roster name (e.g. "Hank & Tank") stays whole. */
function parseSides(competitors: string): Competitor[][] {
  return competitors
    .replace(/\s+vs\.?\s*$/i, "") // a "vs" left dangling while the match is still being filled in
    .split(/\s+(?:vs\.?|def\.?)\s+/i)
    .map((side) => {
      const whole = ROSTER_BY_NAME.get(nameKey(side.replace(/\(c\)/gi, "")));
      const names = whole ? [side] : side.split(/\s*&\s*|\s*,\s*|\s+and\s+/i);
      return names.map(findCompetitor).filter((c): c is Competitor => c !== null);
    })
    .filter((side) => side.length > 0);
}

type Props = { show: ShowKind; date: Date; dateKey: string; index: number; match: PlannedMatch };

function WeeklyMatchGraphic(props: Props) {
  const [useCustom, setUseCustom] = useState(true);
  if (!useCustom) return <GeneratedGraphic {...props} />;

  const { show, dateKey, index, match } = props;
  return (
    <img
      className="MatchImage"
      src={`/Images/Weekly/${show}/${dateKey}/M${index + 1}.webp`}
      onError={() => setUseCustom(false)}
      alt={match.competitors}
      loading="lazy"
      decoding="async"
    />
  );
}

function GeneratedGraphic({ show, date, match }: Props) {
  const { ref, visible, seen } = useOnScreen();

  const parsed = parseSides(match.competitors);
  const sides: Competitor[][] = parsed.length > 0 ? parsed : [[{ name: "TBA" }]];
  const blocks = layoutBlocks(sides);

  return (
    <div
      ref={ref}
      className={`WMG WMG--${show.toLowerCase()} ${visible ? "is-visible" : ""} ${seen ? "is-in" : ""}`}
      role="img"
      aria-label={match.competitors || "TBA"}
    >
      <div className="WMGStreaks" />
      <div className="WMGSpotlight" />
      {TITLE_ICONS[match.championship] && <img src={TITLE_ICONS[match.championship]} alt="" className="WMGBelt" />}

      {/* Photos and name plates are two matching layers, so the colour gradient can sit between them. */}
      <div className="WMGStage">
        {blocks.map((row, r) => (
          <div key={r} className="WMGRow">
            {row.map((block, i) => <GroupPhoto key={i} block={block} />)}
          </div>
        ))}
      </div>

      <div className="WMGForeground" />
      {sides.length === 2 && <span className="WMGVs">VS</span>}

      <div className="WMGStage">
        {blocks.map((row, r) => (
          <div key={r} className="WMGRow">
            {row.map((block, b) => (
              <div key={b} className="WMGCell" style={{ width: `${block.width}cqw` }}>
                {block.plates.map((names, p) => (
                  <div key={p} className="WMGPlateRow">
                    {names.map((name, i) => {
                      // Position across the whole card: left half slides in from the left, right half from the right.
                      const at = b * names.length + i;
                      const across = row.length * names.length;
                      return (
                        <NamePlate
                          key={i}
                          name={name}
                          from={at < across / 2 ? "left" : "right"}
                          width={block.width / block.plates[0].length}
                          height={block.plateHeight}
                          delay={0.15 + (r + p) * 0.12 + Math.min(at, across - 1 - at) * 0.08}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="WMGTop">
        <img src={SHOWS[show].logo} alt="" className="WMGLogo" />
        <span className="WMGDate">
          {date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}
        </span>
      </div>

      {(match.championship || match.matchType) && (
        <div className="WMGDetails">
          {TITLE_ICONS[match.championship] && <img src={TITLE_ICONS[match.championship]} alt="" />}
          {match.championship && <span className="WMGTitle">{titleName(match.championship)}</span>}
          {match.matchType && <span className="WMGType">{match.matchType}</span>}
        </div>
      )}
    </div>
  );
}

/**
 * `visible`: any of the element is on screen right now (runs the background scroll).
 * `seen`: it has been properly scrolled into view at least once (slides the name plates in).
 */
function useOnScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.intersectionRatio >= 0.4) setSeen(true);
      },
      { threshold: [0, 0.4] }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return { ref, visible, seen };
}

// ---------- Layout ----------
// All sizes are in cqw (% of the graphic's width). STAGE_* must match .WMGStage in Planning.css.

const STAGE_WIDTH = 96;
const STAGE_HEIGHT = 44;
const MAX_PHOTO = 42;
const PLATE_GAP = 0.8; // .WMGPlate's margin-bottom
// People overlap like a group photo: at the tightest, each photo is this far (as a share of its size)
// across from the one beside it / down from the line behind it.
const STEP_X = 0.56;
const STEP_Y = 0.56;
// The most of the front line's photos the name plates may cover (any more would hide faces).
const PLATE_COVER = 0.25;

const chunk = <T,>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));

type GroupLayout = {
  size: number;
  perLine: number;
  stepX: number; // cqw between neighbours
  lift: number; // cqw the group is raised by, so it stands behind the name plates rather than under them
};

/** The biggest photos (and how many to a line) for `people` sharing a width x height space above/behind `platesHeight` of plates. */
function layoutGroup(people: number, lines: number, width: number, height: number, platesHeight: number): GroupLayout {
  const perLine = Math.ceil(people / lines);
  const depth = (lines - 1) * STEP_Y;
  const size = Math.min(
    MAX_PHOTO,
    width / (1 + (perLine - 1) * STEP_X),
    height / (1 + depth),
    (height - platesHeight) / (1 + depth - PLATE_COVER),
  );
  const spread = perLine > 1 ? (width - size) / (perLine - 1) : size;
  return {
    size,
    perLine,
    stepX: Math.min(spread, size * 0.72),
    lift: Math.max(0, Math.min(platesHeight - 1.5, height - size * (1 + depth))),
  };
}

const LINE_OPTIONS = [1, 2, 3, 4];
const biggest = <T,>(options: T[], size: (option: T) => number) =>
  options.reduce((best, option) => (size(option) > size(best) + 0.01 ? option : best));

/** A group of superstars and the name plates in front of them. */
type Block = { people: Competitor[]; width: number; group: GroupLayout; plates: string[][]; plateHeight: number };

/**
 * Rows of blocks. A face-off is two blocks, left vs right. Three or more singles competitors are one
 * big group shot across the card, with a plate each in the same order. Three or more teams get a block
 * per team, in whatever grid makes the photos biggest.
 */
function layoutBlocks(sides: Competitor[][]): Block[][] {
  const sideName = (side: Competitor[]) => side.map((c) => c.name).join(" & ");

  if (sides.length > 2 && sides.every((side) => side.length === 1)) {
    const people = sides.flat();
    const options = LINE_OPTIONS.map((lines) => {
      const plateHeight = [6.2, 4.4, 3.4, 2.8][lines - 1];
      const platesHeight = lines * (plateHeight + PLATE_GAP);
      return { plateHeight, group: layoutGroup(people.length, lines, STAGE_WIDTH + 4, STAGE_HEIGHT, platesHeight) };
    });
    const { group, plateHeight } = biggest(options, (o) => o.group.size);
    return [[{ people, width: STAGE_WIDTH, group, plates: chunk(sides.map(sideName), group.perLine), plateHeight }]];
  }

  const rowOptions = sides.length <= 2 ? [1] : LINE_OPTIONS;
  const grids = rowOptions.map((rows) => {
    const cols = Math.ceil(sides.length / rows);
    const width = STAGE_WIDTH / cols;
    const height = STAGE_HEIGHT / rows;
    const plateHeight = Math.min(6.2, height * 0.3);
    const blocks = sides.map((side): Block => {
      // Photos have empty space at the edges, so a group may spill a little past its block.
      const groups = LINE_OPTIONS.map((lines) =>
        layoutGroup(side.length, lines, width * 1.15, height, plateHeight + PLATE_GAP));
      return { people: side, width, group: biggest(groups, (g) => g.size), plates: [[sideName(side)]], plateHeight };
    });
    return { cols, blocks, smallest: Math.min(...blocks.map((b) => b.group.size)) };
  });
  const { blocks, cols } = biggest(grids, (g) => g.smallest);
  return chunk(blocks, cols);
}

function GroupPhoto({ block: { people, width, group } }: { block: Block }) {
  const lines = chunk(people, group.perLine);
  // Lines of the same length would stand exactly in front of each other, so nudge them apart.
  const nudge = lines.length > 1 && lines[0].length === lines[1].length ? group.size * 0.12 : 0;
  const style = {
    width: `${width}cqw`,
    paddingBottom: `${group.lift}cqw`,
    "--wmg-photo": `${group.size}cqw`,
    "--wmg-overlap-x": `${group.stepX - group.size}cqw`,
    "--wmg-overlap-y": `${-group.size * (1 - STEP_Y)}cqw`,
  } as CSSProperties;

  return (
    <div className="WMGCell" style={style}>
      {lines.map((line, i) => (
        <div key={i} className="WMGLine" style={{ left: `${i % 2 ? nudge : -nudge}cqw` }}>
          {/* Whoever is nearest the middle stands in front. */}
          {line.map((c, j) => (
            <Photo key={`${c.name}-${j}`} competitor={c} zIndex={Math.min(j, line.length - 1 - j)} />
          ))}
        </div>
      ))}
    </div>
  );
}

type NamePlateProps = { name: string; from: "left" | "right"; width: number; height: number; delay: number };

function NamePlate({ name, from, width, height, delay }: NamePlateProps) {
  // Every plate on a card is the same height. Long names shrink to fit on one line, or
  // wrap onto a second when that would be bigger.
  const fit = (width - 5) / (name.length * 0.56);
  const oneLine = Math.min(height * 0.74, fit);
  const twoLines = name.includes(" ") ? Math.min(height * 0.42, fit * 1.6) : 0;
  const style = {
    width: `${width - 1.6}cqw`,
    height: `${height}cqw`,
    fontSize: `${Math.max(oneLine, twoLines)}cqw`,
    "--wmg-delay": `${delay}s`,
  } as CSSProperties;

  return (
    <div className={`WMGPlate WMGPlate--${from}`} style={style}>
      <span>{name}</span>
    </div>
  );
}

// ---------- Photo scaling ----------
// Roster photos are cropped anywhere from a tight close-up to a wide half-body shot, so each one is
// zoomed to make every face the same height. Photos that haven't been measured are shown as they are.

const FACE_HEIGHT = 0.53; // share of the photo box; close to the tightest photos, so the rest zoom in to match them
const FACE_CENTRE_Y = 0.42;
const MIN_SCALE = 0.92; // shrinking a close-up any more leaves it looking small beside the others
const MAX_ZOOM = 1.6;
const FRAME_ZOOM = 1.055; // enlarges every photo just past its black frame (see .WMGPhoto img)
const FRAME_CROP = 0.0275;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function photoScaling(src: string): { box?: CSSProperties; img?: CSSProperties } {
  const face = PHOTO_FACES[src];
  if (!face) return {};
  const [height, centreX, centreY, top] = face;
  const scale = FACE_HEIGHT / (height * FRAME_ZOOM);

  // Tight close-up: shrink the whole box slightly, still standing on the same line.
  if (scale <= 1) return { box: { transform: `scale(${Math.max(scale, MIN_SCALE).toFixed(3)})` } };

  // Wide shot: zoom in on the face inside the box, without cutting into the hair or running off the photo.
  const zoom = Math.min(scale, MAX_ZOOM);
  const inBox = (n: number) => (n * FRAME_ZOOM - FRAME_CROP) * zoom;
  const shiftX = clamp(inBox(centreX) - 0.5, 0, zoom - 1);
  const shiftY = clamp(Math.min(inBox(centreY) - FACE_CENTRE_Y, inBox(top)), 0, zoom - 1);
  const percent = (n: number) => `${(n * 100).toFixed(2)}%`;
  return {
    img: {
      width: percent(FRAME_ZOOM * zoom),
      marginLeft: percent(-FRAME_CROP * zoom - shiftX),
      marginTop: percent(-FRAME_CROP * zoom - shiftY),
    },
  };
}

function Photo({ competitor, zIndex }: { competitor: Competitor; zIndex: number }) {
  const { box, img } = photoScaling(competitor.src ?? "");
  return (
    <div className="WMGPhoto" style={{ zIndex, ...box }} title={competitor.name}>
      {competitor.src ? (
        <img src={competitor.src} alt={competitor.name} style={img} loading="lazy" decoding="async" />
      ) : (
        <svg viewBox="0 0 100 100" className="WMGSilhouette" aria-hidden="true">
          <circle cx="50" cy="36" r="19" />
          <path d="M14 100 C14 72 30 60 50 60 C70 60 86 72 86 100 Z" />
          <text x="50" y="44" textAnchor="middle">?</text>
        </svg>
      )}
    </div>
  );
}

export default WeeklyMatchGraphic;
