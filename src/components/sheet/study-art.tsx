const positions = { practice: "left", concept: "center", problem: "right" };

export function StudyArt({ kind }: { kind: keyof typeof positions }) {
  return (
    <span
      aria-hidden="true"
      className="block size-14 shrink-0 bg-[url(/study.webp)] bg-[length:300%_100%] bg-no-repeat sm:size-20"
      style={{ backgroundPosition: positions[kind] }}
    />
  );
}
