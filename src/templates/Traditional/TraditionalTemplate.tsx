import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, photoFrame, sectionTitleSize, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { Flourish } from '@/templates/art';
import { PageMark, Portrait, Rule, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import { photoFlexJustify } from '@/utils/photoLayout';
import type { TemplateProps } from '@/templates/types';

function BlockView({ block, theme, width }: { block: ViewBlock; theme: TemplateProps['theme']; width: number }) {
  const titleSize = sectionTitleSize(theme.headingSize);
  return (
    <section style={{ width }}>
      {block.title ? (
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <Tx text={block.title} font={theme.headingFont} style={{ fontSize: titleSize, color: theme.primaryColor, letterSpacing: '0.04em' }} />
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Rule color={theme.secondaryColor} style={theme.dividerStyle} width={160} />
          </div>
        </div>
      ) : null}
      <div>
        {block.rows.map((row) => (
          <div key={row.label} style={{ display: 'flex', gap: 12, marginBottom: 4 }}>
            <div style={{ width: 180, flex: 'none' }}>
              <Tx text={row.label} font={theme.fontFamily} style={{ fontSize: theme.bodySize - 1, color: theme.primaryColor }} />
            </div>
            <Tx text={row.value} font={theme.fontFamily} style={{ fontSize: theme.bodySize, flex: 1 }} />
          </div>
        ))}
      </div>
      {block.text ? (
        <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize, lineHeight: 1.55, marginTop: 6 }} />
      ) : null}
    </section>
  );
}

export function TraditionalTemplate({ view, theme, language }: TemplateProps) {
  const gap = spacingPx(theme.sectionSpacing);
  const frame = photoFrame(theme.photoSize);
  const showPhoto = Boolean(theme.showPhoto && view.photo);
  const width = 714;
  const budgetKey = `traditional-${gap}-${frame.height}-${showPhoto}-${theme.bodySize}-${theme.headingSize}`;
  const name = view.name || translate(language, 'preview.yourName');

  return (
    <TemplateShell
      blocks={view.blocks}
      measureWidth={width}
      gap={gap}
      budgetKey={budgetKey}
      maxHeightForPage={(page) => A4_HEIGHT - 120 - (page === 0 ? 78 + (showPhoto ? frame.height : 0) : 42)}
      renderBlock={(block) => <BlockView block={block} theme={theme} width={width} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template="traditional" style={pageBox(theme)}>
          {theme.borderStyle !== 'none' ? (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: 12,
                  border: `${theme.borderStyle === 'solid' ? 1 : 3}px ${theme.borderStyle === 'solid' ? 'solid' : 'double'} ${theme.borderColor}`,
                  pointerEvents: 'none',
                }}
              />
              {theme.borderStyle === 'ornate' ? (
                <div style={{ position: 'absolute', inset: 18, border: `1px solid ${theme.secondaryColor}`, pointerEvents: 'none' }} />
              ) : null}
            </>
          ) : null}
          <div style={{ padding: '36px 40px 42px', position: 'relative' }}>
            {pageIndex === 0 ? (
              <header style={{ textAlign: 'center', marginBottom: 8 }}>
                {theme.showDecorations ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                    <Tx
                      text={view.invocation || translate(language, 'ornament.traditional')}
                      font="Tiro Devanagari Hindi"
                      style={{ fontSize: 14, color: theme.secondaryColor, letterSpacing: '0.14em' }}
                    />
                    <Flourish color={theme.primaryColor} />
                  </div>
                ) : null}
                {showPhoto && view.photo ? (
                  <div style={{ display: 'flex', justifyContent: photoFlexJustify(theme.photoPosition), margin: '10px 0' }}>
                    <Portrait theme={theme} src={view.photo} width={frame.width} height={frame.height} radius={8} border={`3px solid ${theme.secondaryColor}`} />
                  </div>
                ) : null}
                <Tx
                  as="h1"
                  text={name}
                  font={theme.headingFont}
                  style={{ fontSize: theme.headingSize, color: theme.primaryColor, opacity: view.name ? 1 : 0.45, lineHeight: 1.1 }}
                />
                {view.tagline ? (
                  <Tx text={view.tagline} font={theme.fontFamily} style={{ fontSize: 12, marginTop: 4, color: theme.secondaryColor }} />
                ) : null}
              </header>
            ) : (
              <Tx as="h2" text={name} font={theme.headingFont} style={{ fontSize: 18, color: theme.primaryColor, textAlign: 'center', marginBottom: 8 }} />
            )}
            {stackBlocks(pageBlocks, gap, (block) => (
              <BlockView block={block} theme={theme} width={width} />
            ))}
          </div>
          <PageMark pageIndex={pageIndex} pageCount={pageCount} language={language} color={theme.secondaryColor} />
        </article>
      )}
    />
  );
}
