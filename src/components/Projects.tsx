"use client";
import { LAYOUT, TEXT, INTERACTIVE, SURFACE } from "@/lib/styles";
import type { Project } from "@/types";
import Image from "next/image";
import projectsData from "@/data/projects.json";

function formatStack(stack: string): string {
  return stack
    .split(",")
    .map((tech) => tech.trim())
    .filter(Boolean)
    .join(", ");
}

function ProjectLinks({ project }: { project: Project }) {
  const hasGithub = Boolean(project.github_link?.trim());
  const hasLive = Boolean(project.live_link?.trim());

  if (!hasGithub && !hasLive) return null;

  return (
    <div className="flex flex-wrap gap-3 mt-6">
      {hasLive && (
        <a
          href={project.live_link}
          target="_blank"
          rel="noopener noreferrer"
          className={`${INTERACTIVE.buttonBase} ${INTERACTIVE.buttonPrimary} ${INTERACTIVE.focus}`}
        >
          View live site
        </a>
      )}
      {hasGithub && (
        <a
          href={project.github_link}
          target="_blank"
          rel="noopener noreferrer"
          className={`${INTERACTIVE.buttonBase} ${INTERACTIVE.buttonSecondary} ${INTERACTIVE.focus}`}
        >
          Source code
        </a>
      )}
    </div>
  );
}

function FeaturedProject({ project }: { project: Project }) {
  return (
    <article
      className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pb-14 sm:pb-16 border-b ${SURFACE.rule}`}
      itemScope
      itemType="https://schema.org/CreativeWork"
    >
      <div
        className={`lg:col-span-7 relative aspect-16/10 ${SURFACE.panel} rounded-xl overflow-hidden border ${SURFACE.rule}`}
      >
        {project.image && (
          <Image
            src={project.image}
            alt={`${project.title} - ${project.description}`}
            fill
            sizes="(max-width: 1023px) 100vw, 58vw"
            loading="eager"
            className="object-cover transition-transform duration-500 ease-out motion-reduce:transition-none hover:scale-[1.03]"
            itemProp="image"
          />
        )}
      </div>

      <div className="lg:col-span-5">
        <h3
          className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4ece4]"
          itemProp="name"
        >
          {project.title}
        </h3>
        <p className={`${TEXT.body} mt-3`} itemProp="description">
          {project.description}
        </p>
        <p className={`${TEXT.meta} mt-4 text-[#f29b63]`} itemProp="keywords">
          {formatStack(project.tech_stack)}
        </p>
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}

function ShowcaseProject({ project }: { project: Project }) {
  return (
    <article
      className="flex flex-col"
      itemScope
      itemType="https://schema.org/CreativeWork"
    >
      <div
        className={`relative aspect-16/10 ${SURFACE.panel} rounded-xl overflow-hidden border ${SURFACE.rule}`}
      >
        {project.image && (
          <Image
            src={project.image}
            alt={`${project.title} - ${project.description}`}
            fill
            sizes="(max-width: 767px) 100vw, 50vw"
            loading="eager"
            className="object-cover transition-transform duration-500 ease-out motion-reduce:transition-none hover:scale-[1.03]"
            itemProp="image"
          />
        )}
      </div>

      <h3 className={`${TEXT.itemTitle} mt-5`} itemProp="name">
        {project.title}
      </h3>
      <p className={`${TEXT.body} mt-2`} itemProp="description">
        {project.description}
      </p>
      <p className={`${TEXT.meta} mt-3`} itemProp="keywords">
        {formatStack(project.tech_stack)}
      </p>
      <ProjectLinks project={project} />
    </article>
  );
}

function SystemRow({ project }: { project: Project }) {
  return (
    <article
      className={`grid grid-cols-[76px_1fr] sm:grid-cols-[120px_1fr] gap-x-4 sm:gap-x-7 gap-y-3 sm:gap-y-1.5 items-center sm:items-start py-6 border-t ${SURFACE.rule}`}
      itemScope
      itemType="https://schema.org/CreativeWork"
    >
      <div className="relative h-12 sm:h-[72px] sm:row-span-2 bg-white rounded-lg overflow-hidden">
        {project.image && (
          <Image
            src={project.image}
            alt={`${project.title} - ${project.description}`}
            fill
            sizes="(max-width: 639px) 76px, 120px"
            loading="lazy"
            className="object-contain p-1.5 sm:p-2.5"
            itemProp="image"
          />
        )}
      </div>

      <div className="min-w-0 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-4">
        <h3
          className="text-lg sm:text-xl font-semibold tracking-tight text-[#f4ece4]"
          itemProp="name"
        >
          {project.title}
        </h3>
        <p className={`${TEXT.meta} shrink-0`} itemProp="keywords">
          {formatStack(project.tech_stack)}
        </p>
      </div>

      <p
        className={`col-span-2 sm:col-span-1 sm:col-start-2 ${TEXT.body}`}
        itemProp="description"
      >
        {project.description}
      </p>
    </article>
  );
}

export default function Projects() {
  const projects = [...(projectsData as Project[])].sort(
    (a, b) => a.order - b.order
  );
  const screenshots = projects.filter((p) => p.image_fit !== "contain");
  const systems = projects.filter((p) => p.image_fit === "contain");
  const [featured, ...secondary] = screenshots;

  return (
    <div className={`${LAYOUT.section} ${SURFACE.band}`}>
      <div className={LAYOUT.container}>
        <div className="mb-12 sm:mb-16">
          <h2 className={TEXT.heading}>Selected projects</h2>
          <p className={`${TEXT.subheading} mt-3`}>
            Web applications and internal platforms built for local commerce and
            public-sector teams.
          </p>
        </div>

        {featured && <FeaturedProject project={featured} />}

        {secondary.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12 pt-14 sm:pt-16">
            {secondary.map((project) => (
              <ShowcaseProject key={project.id} project={project} />
            ))}
          </div>
        )}

        {systems.length > 0 && (
          <div className="mt-20 sm:mt-24">
            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#f4ece4] mb-4">
              Institutional and learning platforms
            </h3>
            <div className={`border-b ${SURFACE.rule}`}>
              {systems.map((project) => (
                <SystemRow key={project.id} project={project} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
