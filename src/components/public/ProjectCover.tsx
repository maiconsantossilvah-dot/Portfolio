import type { PublicProject } from "../../repositories/publicProjects";
import { MediaImage } from "../MediaImage";

export function ProjectCover({
  project,
  eager = false,
}: {
  project: PublicProject;
  eager?: boolean;
}) {
  const cover = project.sample?.cover;
  if (cover)
    return (
      <img
        src={cover.src}
        alt=""
        width={cover.width}
        height={cover.height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    );
  return project.cover_media_id ? (
    <MediaImage id={project.cover_media_id} thumbnail={!eager} eager={eager} />
  ) : null;
}
