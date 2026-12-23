import { Project } from "./data";
import SmartLink from "app/components/SmartLink";

export default class ProjectList {
  static Links({ project }: { project: Project }) {
    const links = [
      { href: project.report, label: "Report" },
      { href: project.link, label: "Link" },
      { href: project.slides, label: "Slides" },
      { href: project.repo, label: "GitHub" },
    ].filter((l) => l.href);
    return links.map(({ href, label }) => (
      <SmartLink key={label} href={href!}>
        [{label}]
      </SmartLink>
    ));
  }

  static Item({ project }: { project: Project }) {
    const slug = project.title.toLowerCase().replace(/\s+/g, "-");
    return (
      <div id={slug} className="w-full py-3">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h3 className="font-semibold tracking-tight text-neutral-900">
            {project.title}
          </h3>
          <div className="flex gap-x-1.5 text-sm">
            <ProjectList.Links project={project} />
          </div>
        </div>
        <p className="text-base text-neutral-700">{project.summary}</p>
      </div>
    );
  }

  static List({ projects }: { projects: Project[] }) {
    return (
      <div className="content w-full">
        {projects.map((project) => (
          <ProjectList.Item key={project.title} project={project} />
        ))}
      </div>
    );
  }
}
