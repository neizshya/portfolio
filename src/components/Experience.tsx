import { LAYOUT, TEXT, SURFACE } from "@/lib/styles";
import type { ResumeItem } from "@/types";
import milestonesData from "@/data/milestones.json";

const TYPE_LABELS: Record<string, string> = {
  education: "Education",
  work: "Work",
  future: "Next",
};

function TimelineRow({ item }: { item: ResumeItem }) {
  const typeLabel = TYPE_LABELS[item.type ?? "work"] ?? "Work";
  const isCurrent = item.type === "future";

  return (
    <li className={`grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-2 sm:gap-8 py-7 border-t ${SURFACE.rule}`}>
      <div className="flex sm:flex-col items-baseline sm:items-start justify-between sm:justify-start gap-2">
        <time className="text-sm tabular-nums text-[#c2b4be]">{item.date}</time>
        <span
          className={`text-xs font-medium ${
            isCurrent ? "text-[#f29b63]" : "text-[#c2b4be]"
          }`}
        >
          {typeLabel}
        </span>
      </div>

      <article className="min-w-0">
        <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[#f4ece4] leading-snug">
          {item.title}
        </h3>
        <p className="text-sm sm:text-base font-medium text-[#f29b63] mt-1">
          {item.company}
        </p>
        <p className={`${TEXT.body} mt-2.5`}>{item.description}</p>
      </article>
    </li>
  );
}

export default function Experience() {
  const items = milestonesData as ResumeItem[];

  return (
    <section
      aria-labelledby="experience-heading"
      className={`${LAYOUT.section} ${SURFACE.canvas}`}
    >
      <div
        className={`${LAYOUT.container} grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12`}
      >
        <div className="lg:col-span-4 lg:sticky lg:top-16 self-start">
          <h2 id="experience-heading" className={TEXT.heading}>
            Experience and Education
          </h2>
          {/* <p className={`${TEXT.subheading} mt-3`}>
            Background across university study, front-end internships, and
            full-stack work on public-sector systems.
          </p> */}
        </div>

        <ol className={`lg:col-span-8 border-b ${SURFACE.rule}`}>
          {items.map((item, index) => (
            <TimelineRow
              key={item.id ?? `${item.title}-${index}`}
              item={item}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
