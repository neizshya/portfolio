import { TEXT, SPACING, COLORS_CSS } from "@/lib/styles";
import type { ResumeItem } from "@/types";
import milestonesData from "@/data/milestones.json";

const TYPE_STYLES: Record<string, { label: string; dot: string; badge: string }> =
  {
    education: {
      label: "Education",
      dot: "bg-amber-300",
      badge: "bg-amber-400/15 text-amber-300",
    },
    work: {
      label: "Work",
      dot: "bg-green-400",
      badge: "bg-green-400/15 text-green-400",
    },
    future: {
      label: "Next",
      dot: "bg-sky-300",
      badge: "bg-sky-400/15 text-sky-300",
    },
  };

function TimelineItem({ item }: { item: ResumeItem }) {
  const style = TYPE_STYLES[item.type ?? "work"] ?? TYPE_STYLES.work;

  return (
    <li className="relative pl-8 sm:pl-10 pb-8 last:pb-0">
      <span
        aria-hidden="true"
        className={`absolute left-0 top-6 h-3 w-3 -translate-x-[7px] rounded-full ring-4 ring-black ${style.dot}`}
      />
      <article
        className={`${COLORS_CSS.card} rounded-xl ${SPACING.cardPadding} shadow-lg`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <time className="text-xs sm:text-sm font-mono text-gray-300">
            {item.date}
          </time>
          <span
            className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${style.badge}`}
          >
            {style.label}
          </span>
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
          {item.title}
        </h3>
        <p className="text-sm sm:text-base font-medium text-green-400 mt-1">
          {item.company}
        </p>
        <p className={`${TEXT.cardText} mt-2 leading-relaxed`}>
          {item.description}
        </p>
      </article>
    </li>
  );
}

export default function Experience() {
  const items = milestonesData as ResumeItem[];

  return (
    <section
      aria-labelledby="experience-heading"
      className="bg-black py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-4xl mx-auto">
        <div className={`text-center ${SPACING.sectionTitle}`}>
          <h2 id="experience-heading" className={`${TEXT.heading} mb-3 sm:mb-4`}>
            Experience &amp; Education
          </h2>
          <p className={TEXT.subheading}>
            Timeline of my academic background and development experience
          </p>
        </div>

        <ol className="relative border-l-2 border-gray-700 ml-2">
          {items.map((item, index) => (
            <TimelineItem key={item.id ?? `${item.title}-${index}`} item={item} />
          ))}
        </ol>
      </div>
    </section>
  );
}
