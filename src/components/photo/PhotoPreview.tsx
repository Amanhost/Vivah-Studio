export function PhotoPreview({
  src,
  label,
  shape = 'rectangle',
}: {
  src: string | null;
  label: string;
  shape?: 'rectangle' | 'circle';
}) {
  return (
    <figure className="min-w-0">
      <div
        className={`flex h-36 w-full items-center justify-center overflow-hidden border border-ink/10 bg-canvas ${shape === 'circle' ? 'rounded-full' : ''}`}
      >
        {src ? (
          <img src={src} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="px-3 text-center text-xs text-ink/45">{label}</span>
        )}
      </div>
      <figcaption className="mt-1 text-xs text-ink/60">{label}</figcaption>
    </figure>
  );
}
