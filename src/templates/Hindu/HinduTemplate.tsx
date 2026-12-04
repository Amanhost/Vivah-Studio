import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, photoFrame, sectionTitleSize, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { Kolam } from '@/templates/art';
import { PageMark, Portrait, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import { photoFlexJustify } from '@/utils/photoLayout';
import type { TemplateProps } from '@/templates/types';

function BlockView({ block, theme }: { block: ViewBlock; theme: TemplateProps['theme'] }) {
  const highlighted = block.sectionId === 'horoscope';
  return (
    <section
      style={{
        background: highlighted ? '#fff1e0' : 'transparent',
        border: highlighted ? `1px solid ${theme.secondaryColor}` : undefined,
        padding: highlighted ? 10 : 0,
      }}
    >
      {block.title ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 6 }}>
          <Tx text={block.title} font={theme.headingFont} style={{ fontSize: sectionTitleSize(theme.headingSize) + 1, color: theme.primaryColor }} />
          {theme.dividerStyle !== 'none' ? <Kolam color={theme.secondaryColor} /> : null}
        </div>
      ) : null}
      <div>
        {block.rows.map((row) => (
          <div key={row.label} style={{ display: 'flex', gap: 10, marginBottom: 4 }}>
            <div style={{ width: 150, flex: 'none' }}>
              <Tx text={row.label} font={theme.fontFamily} style={{ fontSize: theme.bodySize - 1, color: theme.primaryColor }} />
            </div>
            <Tx text={row.value} font={theme.fontFamily} style={{ fontSize: theme.bodySize, flex: 1 }} />
          </div>
        ))}
      </div>
      {block.text ? (
        <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize, lineHeight: 1.5, marginTop: 6 }} />
      ) : null}
    </section>
  );
}

export function HinduTemplate({ view, theme, language }: TemplateProps) {
  const gap = spacingPx(theme.sectionSpacing);
  const frame = photoFrame(theme.photoSize);
  const showPhoto = Boolean(theme.showPhoto && view.photo);
  const width = 680;
  const name = view.name || translate(language, 'preview.yourName');

  return (
    <TemplateShell
      blocks={view.blocks}
      measureWidth={width}
      gap={gap}
      budgetKey={`hindu-${gap}-${showPhoto}-${frame.height}-${theme.bodySize}`}
      maxHeightForPage={(page) => A4_HEIGHT - 110 - (page === 0 ? 86 + (showPhoto ? frame.height : 0) : 36)}
      renderBlock={(block) => <BlockView block={block} theme={theme} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template="hindu" style={pageBox(theme)}>
          <div style={{ height: 18, background: theme.secondaryColor }} />
          <div style={{ height: 8, background: theme.primaryColor }} />
          {theme.borderStyle !== 'none' ? (
            <div
              style={{
                position: 'absolute',
                inset: 34,
                border: theme.borderStyle === 'solid' ? `1px solid ${theme.borderColor}` : `3px double ${theme.borderColor}`,
                pointerEvents: 'none',
              }}
            />
          ) : null}
          <div style={{ padding: '22px 48px 36px', textAlign: 'center' }}>
            {pageIndex === 0 ? (
              <header>
                {theme.showDecorations ? (
                  <Tx text={translate(language, 'ornament.hindu')} font="Tiro Devanagari Hindi" style={{ fontSize: 28, color: theme.primaryColor }} />
                ) : (
                  <Tx text={translate(language, 'doc.title')} font={theme.headingFont} style={{ fontSize: 14, color: theme.secondaryColor }} />
                )}
                {showPhoto && view.photo ? (
                  <div style={{ display: 'flex', justifyContent: photoFlexJustify(theme.photoPosition), margin: '8px 0' }}>
                    <Portrait theme={theme} src={view.photo} width={frame.width} height={frame.height} radius={4} border={`4px solid ${theme.primaryColor}`} />
                  </div>
                ) : null}
                <Tx as="h1" text={name} font={theme.headingFont} style={{ fontSize: theme.headingSize, color: theme.primaryColor, opacity: view.name ? 1 : 0.45, lineHeight: 1.15 }} />
                {view.tagline ? <Tx text={view.tagline} font={theme.fontFamily} style={{ display: 'block', marginTop: 4 }} /> : null}
              </header>
            ) : (
              <Tx text={name} font={theme.headingFont} style={{ fontSize: 20, color: theme.primaryColor }} />
            )}
            <div style={{ textAlign: 'left', marginTop: 12 }}>
              {stackBlocks(pageBlocks, gap, (block) => (
                <BlockView block={block} theme={theme} />
              ))}
            </div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: theme.primaryColor }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 8, height: 6, background: theme.secondaryColor }} />
          <PageMark pageIndex={pageIndex} pageCount={pageCount} language={language} color={theme.primaryColor} />
        </article>
      )}
    />
  );
}
