import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, photoFrame, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { FloralCorner } from '@/templates/art';
import { PageMark, Portrait, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import { photoFlexJustify, photoHeaderDirection } from '@/utils/photoLayout';
import type { TemplateProps } from '@/templates/types';
import type { FrameKind, GalleryStyle, HeaderKind } from '@/templates/gallery/galleryStyles';

function CornerDots({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <circle cx="6" cy="6" r="2" fill={color} />
      <circle cx="14" cy="6" r="1.4" fill={color} />
      <circle cx="6" cy="14" r="1.4" fill={color} />
      <path d="M4 22h10M22 4v10" stroke={color} strokeWidth="1" />
    </svg>
  );
}

function Arch({ color }: { color: string }) {
  return (
    <svg width="220" height="36" viewBox="0 0 220 36" aria-hidden>
      <path d="M8 34 V18 C8 6 40 4 70 10 C90 2 130 2 150 10 C180 4 212 6 212 18 V34" fill="none" stroke={color} strokeWidth="1.4" />
      <circle cx="110" cy="14" r="3" fill={color} />
    </svg>
  );
}

function Elephants({ color }: { color: string }) {
  return (
    <svg width="220" height="22" viewBox="0 0 220 22" aria-hidden>
      {Array.from({ length: 5 }, (_, index) => (
        <path
          key={index}
          fill={color}
          transform={`translate(${index * 44} 0)`}
          d="M6 18c2-6 6-8 10-8 1-3 4-5 8-5 3 0 5 1 6 3 3-1 6 1 6 4h2c1 0 2 2 1 4h-3c0 2-2 4-4 4h-2v-2H14v2H8c-2 0-4-2-2-4z"
        />
      ))}
    </svg>
  );
}

function LanternBand({ primary, secondary }: { primary: string; secondary: string }) {
  return (
    <svg width="100%" height="28" viewBox="0 0 680 28" preserveAspectRatio="none" aria-hidden>
      <rect width="680" height="28" fill={primary} />
      {Array.from({ length: 12 }, (_, index) => (
        <polygon key={index} points={`${18 + index * 56},4 ${32 + index * 56},14 ${18 + index * 56},24 ${4 + index * 56},14`} fill="none" stroke={secondary} strokeWidth="1" />
      ))}
    </svg>
  );
}

function Frame({ kind, primary, secondary, show }: { kind: FrameKind; primary: string; secondary: string; show: boolean }) {
  if (!show || kind === 'lantern') {
    return (
      <div style={{ position: 'absolute', inset: 14, border: `1px solid ${primary}`, pointerEvents: 'none' }} />
    );
  }
  if (kind === 'floral') {
    return (
      <>
        <div style={{ position: 'absolute', inset: 12, border: `1px solid ${primary}`, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', left: 4, top: 4 }}><FloralCorner color={secondary} /></div>
        <div style={{ position: 'absolute', right: 4, top: 4, transform: 'scaleX(-1)' }}><FloralCorner color={secondary} /></div>
        <div style={{ position: 'absolute', left: 4, bottom: 4, transform: 'scaleY(-1)' }}><FloralCorner color={secondary} /></div>
        <div style={{ position: 'absolute', right: 4, bottom: 4, transform: 'scale(-1)' }}><FloralCorner color={secondary} /></div>
      </>
    );
  }
  if (kind === 'velvet') {
    return (
      <>
        <div style={{ position: 'absolute', inset: 8, border: `8px solid ${primary}`, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 20, border: `1px solid ${secondary}`, pointerEvents: 'none' }} />
      </>
    );
  }
  if (kind === 'classic' || kind === 'double') {
    return (
      <>
        <div style={{ position: 'absolute', inset: 10, border: `3px double ${kind === 'classic' ? secondary : primary}`, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 18, border: `1px solid ${kind === 'classic' ? primary : secondary}`, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', left: 8, top: 8 }}><CornerDots color={secondary} /></div>
        <div style={{ position: 'absolute', right: 8, top: 8, transform: 'scaleX(-1)' }}><CornerDots color={secondary} /></div>
        <div style={{ position: 'absolute', left: 8, bottom: 8, transform: 'scaleY(-1)' }}><CornerDots color={secondary} /></div>
        <div style={{ position: 'absolute', right: 8, bottom: 8, transform: 'scale(-1)' }}><CornerDots color={secondary} /></div>
      </>
    );
  }
  return <div style={{ position: 'absolute', inset: 12, border: `2px solid ${primary}`, pointerEvents: 'none' }} />;
}

function invocation(header: HeaderKind, language: TemplateProps['language']) {
  if (header === 'bismillah') return translate(language, 'ornament.muslim');
  if (header === 'om') return translate(language, 'ornament.hindu');
  return translate(language, 'ornament.ganesh');
}

function BlockView({ block, theme }: { block: ViewBlock; theme: TemplateProps['theme'] }) {
  return (
    <section>
      {block.title ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '4px 0 8px' }}>
          <div style={{ height: 1, flex: 1, background: theme.primaryColor }} />
          <Tx text={block.title} font={theme.headingFont} style={{ fontSize: 14, color: theme.primaryColor }} />
          <div style={{ height: 1, flex: 1, background: theme.primaryColor }} />
        </div>
      ) : null}
      {block.rows.map((row) => (
        <div key={row.label} style={{ display: 'flex', gap: 8, marginBottom: 3 }}>
          <div style={{ width: 148, flex: 'none' }}>
            <Tx text={row.label} font={theme.fontFamily} style={{ fontSize: theme.bodySize - 1, color: theme.primaryColor }} />
          </div>
          <Tx text={row.value} font={theme.fontFamily} style={{ fontSize: theme.bodySize, flex: 1, lineHeight: 1.35 }} />
        </div>
      ))}
      {block.text ? <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize, lineHeight: 1.5, marginTop: 4 }} /> : null}
    </section>
  );
}

export function GallerySheet({ view, theme, language, style }: TemplateProps & { style: GalleryStyle }) {
  const gap = spacingPx(theme.sectionSpacing);
  const frame = photoFrame(theme.photoSize);
  const showPhoto = Boolean(theme.showPhoto && view.photo);
  const name = view.name || translate(language, 'preview.yourName');
  const width = 680;
  const headerHeight = (page: number) => {
    if (page > 0) return 28;
    const title = 86;
    if (!showPhoto) return title;
    if (style.photo === 'circle') return title + frame.height + 8;
    return Math.max(title, frame.height + 4);
  };

  return (
    <TemplateShell
      blocks={view.blocks}
      measureWidth={width}
      gap={gap}
      budgetKey={`${style.id}-${gap}-${showPhoto}-${frame.height}-${theme.bodySize}-${theme.showDecorations}`}
      maxHeightForPage={(page) => A4_HEIGHT - 72 - headerHeight(page)}
      renderBlock={(block) => <BlockView block={block} theme={theme} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template={style.id} style={pageBox(theme)}>
          <Frame kind={style.frame} primary={theme.primaryColor} secondary={theme.secondaryColor} show={theme.showDecorations} />
          <div style={{ padding: '28px 36px 40px', position: 'relative' }}>
            {pageIndex === 0 ? (
              <header style={{ marginBottom: 8 }}>
                {style.frame === 'lantern' && theme.showDecorations ? <LanternBand primary={theme.primaryColor} secondary={theme.secondaryColor} /> : null}
                {style.frame === 'arch' && theme.showDecorations ? (
                  <div style={{ display: 'flex', justifyContent: 'center' }}><Arch color={theme.primaryColor} /></div>
                ) : null}
                {style.frame === 'elephant' && theme.showDecorations ? (
                  <div style={{ display: 'flex', justifyContent: 'center' }}><Elephants color={theme.primaryColor} /></div>
                ) : null}
                <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginTop: 8, flexDirection: photoHeaderDirection(theme.photoPosition) }}>
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    {theme.showDecorations ? (
                      <Tx text={view.invocation || invocation(style.header, language)} font={theme.headingFont} style={{ display: 'block', fontSize: 13, color: theme.secondaryColor }} />
                    ) : null}
                    <Tx text={translate(language, 'doc.title')} font={theme.headingFont} style={{ display: 'block', marginTop: 4, fontSize: 12, letterSpacing: '0.16em', color: theme.primaryColor }} />
                    <Tx as="h1" text={name} font={theme.headingFont} style={{ display: 'block', marginTop: 4, fontSize: Math.min(theme.headingSize, 30), lineHeight: 1.15, color: theme.primaryColor, opacity: view.name ? 1 : 0.55 }} />
                  </div>
                  {showPhoto && style.photo === 'side' && view.photo ? (
                    <Portrait theme={theme} src={view.photo} width={frame.width} height={frame.height} radius={4} border={`3px solid ${theme.secondaryColor}`} />
                  ) : null}
                </div>
                {showPhoto && style.photo === 'circle' && view.photo ? (
                  <div style={{ display: 'flex', justifyContent: photoFlexJustify(theme.photoPosition), marginTop: 8 }}>
                    <Portrait theme={theme} src={view.photo} width={frame.width} height={frame.height} radius="50%" border={`4px solid ${theme.secondaryColor}`} />
                  </div>
                ) : null}
              </header>
            ) : (
              <Tx text={name} font={theme.headingFont} style={{ display: 'block', textAlign: 'center', color: theme.primaryColor, marginBottom: 8 }} />
            )}
            {stackBlocks(pageBlocks, gap, (block) => (
              <BlockView block={block} theme={theme} />
            ))}
          </div>
          <PageMark pageIndex={pageIndex} pageCount={pageCount} language={language} color={theme.primaryColor} />
        </article>
      )}
    />
  );
}
