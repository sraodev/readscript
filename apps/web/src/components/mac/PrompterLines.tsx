"use client";

export interface Row {
  fontSize: number;
  lineHeight: number;
  fontWeight: number;
  color: string;
}

interface Props {
  lines: string[][];
  line: number;
  /** Words of the current line already spoken, shown in `spokenColor`. */
  spoken: number;
  spokenColor: string;
  /** How the current line and the lines after it look, from the top down. */
  rows: Row[];
}

const EASE = "0.45s cubic-bezier(0.3, 0.7, 0.2, 1)";

/** The lines being read. When the current line is finished, the lines below it move up one place. */
export function PrompterLines({ lines, line, spoken, spokenColor, rows }: Props) {
  const tops = rows.map((_, index) => rows.slice(0, index).reduce((sum, row) => sum + row.lineHeight, 0));
  const height = tops[rows.length - 1] + rows[rows.length - 1].lineHeight;

  // One line above and one below the visible rows are kept, so lines can slide out and in.
  const shown: number[] = [];
  for (let index = Math.max(0, line - 1); index <= Math.min(lines.length - 1, line + rows.length); index++) {
    shown.push(index);
  }

  return (
    <div className="relative" style={{ height }}>
      {shown.map((index) => {
        const place = index - line;
        const visible = place >= 0 && place < rows.length;
        const row = rows[Math.min(Math.max(place, 0), rows.length - 1)];
        const top = place < 0 ? -rows[0].lineHeight : place >= rows.length ? height : tops[place];
        const words = lines[index];
        return (
          <div
            key={index}
            aria-hidden={!visible}
            className="absolute inset-x-0 top-0 text-center whitespace-nowrap"
            style={{
              transform: `translateY(${top}px)`,
              opacity: visible ? 1 : 0,
              fontSize: row.fontSize,
              lineHeight: `${row.lineHeight}px`,
              fontWeight: row.fontWeight,
              color: row.color,
              transition: `transform ${EASE}, opacity ${EASE}, font-size ${EASE}, color ${EASE}`,
            }}
          >
            {place === 0 && spoken > 0 ? (
              <>
                <span style={{ color: spokenColor }}>{words.slice(0, spoken).join(" ")}</span>{" "}
                {words.slice(spoken).join(" ")}
              </>
            ) : (
              words.join(" ")
            )}
          </div>
        );
      })}
    </div>
  );
}
