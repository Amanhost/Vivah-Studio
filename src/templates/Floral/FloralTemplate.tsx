import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, photoFrame, sectionTitleSize, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { FloralCorner } from '@/templates/art';
import { FieldRow, PageMark, Portrait, Rule, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import { photoFlexJustify } from '@/utils/photoLayout';
import type { TemplateProps } from '@/templates/types';

function BlockView({ block, theme }: { block: ViewBlock; theme: TemplateProps['theme'] }) {
  return (
    <section style={{ textAlign: 'center' }}>
      {block.title ? (
        <Tx
          text={block.title}
          font={theme.headingFont}
          style={{ display: 'block', fontSize: Math.max(20, sectionTitleSize(theme.headingSize) + 4), color: theme.primaryColor, marginBottom: 4 }}
        />
      ) : null}
      <Rule color={theme.secondaryColor} style={theme.dividerStyle} width={120} />
      <div style={{ textAlign: 'left', marginTop: 4 }}>
        {block.rows.map((row) => (
          <FieldRow
            key={row.label}
            label={row.label}
            value={row.value}
            labelFont="Lora"
            valueFont={theme.fontFamily}
            labelSize={theme.bodySize - 1}
            valueSize={theme.bodySize}
            labelColor={theme.primaryColor}
            labelWidth={160}
            gap={8}
            labelStyle={{ fontStyle: 'italic' }}
          />
        ))}
      </div>
      {block.text ? (
        <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize, lineHeight: 1.55, marginTop: 6, textAlign: 'left' }} />
      ) : null}
    </section>
  );
}

export function FloralTemplate({ view, theme, language }: TemplateProps) {
  const gap = spacingPx(theme.sectionSpacing);
  const frame = photoFrame(theme.photoSize);
  const showPhoto = Boolean(theme.showPhoto && view.photo);
  const width = 640;
  const name = view.name || translate(language, 'preview.yourName');

  return (
    <TemplateShell
      blocks={view.blocks}
      measureWidth={width}
      gap={gap}
      budgetKey={`floral-${gap}-${showPhoto}-${frame.height}-${theme.bodySize}`}
      maxHeightForPage={(page) => A4_HEIGHT - 130 - (page === 0 ? 70 + (showPhoto ? frame.height : 0) : 24)}
      renderBlock={(block) => <BlockView block={block} theme={theme} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template="floral" style={pageBox(theme)}>
          {theme.showDecorations ? (
            <>
              <div style={{ position: 'absolute', top: 8, left: 8 }}>
                <FloralCorner color={theme.secondaryColor} />
              </div>
              <div style={{ position: 'absolute', top: 8, right: 8 }}>
                <FloralCorner color={theme.secondaryColor} flip />
              </div>
              <div style={{ position: 'absolute', bottom: 8, left: 8, transform: 'scaleY(-1)' }}>
                <FloralCorner color={theme.secondaryColor} />
              </div>
              <div style={{ position: 'absolute', bottom: 8, right: 8, transform: 'scaleY(-1)' }}>
                <FloralCorner color={theme.secondaryColor} flip />
              </div>
            </>
          ) : null}
          {theme.borderStyle !== 'none' ? (
            <div style={{ position: 'absolute', inset: 22, border: `1px solid ${theme.borderColor}`, borderRadius: 18, pointerEvents: 'none' }} />
          ) : null}
          <div style={{ padding: '48px 70px 40px', position: 'relative' }}>
            {pageIndex === 0 ? (
              <header style={{ textAlign: 'center', marginBottom: 8 }}>
                <Tx text={translate(language, 'ornament.floral')} font="Great Vibes" style={{ fontSize: 28, color: theme.primaryColor }} />
                {showPhoto && view.photo ? (
                  <div style={{ display: 'flex', justifyContent: photoFlexJustify(theme.photoPosition), margin: '8px 0' }}>
                    <Portrait
                      theme={theme}
                      src={view.photo}
                      width={frame.width}
                      height={frame.height}
                      radius="46% 46% 42% 42%"
                      border={`6px solid ${theme.backgroundColor}`}
                    />
                  </div>
                ) : null}
                <Tx as="h1" text={name} font="Lora" style={{ fontSize: Math.min(theme.headingSize, 34), opacity: view.name ? 1 : 0.45, lineHeight: 1.15 }} />
                {view.tagline ? (
                  <Tx text={view.tagline} font={theme.fontFamily} style={{ display: 'block', marginTop: 4, fontSize: 13, color: theme.primaryColor }} />
                ) : null}
              </header>
            ) : (
              <Tx text={name} font="Lora" style={{ display: 'block', textAlign: 'center', fontSize: 18, marginBottom: 10 }} />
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
