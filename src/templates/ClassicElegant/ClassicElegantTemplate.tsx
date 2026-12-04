import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, photoFrame, sectionTitleSize, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { PageMark, Portrait, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import { photoFlexJustify } from '@/utils/photoLayout';
import type { TemplateProps } from '@/templates/types';

function BlockView({ block, theme }: { block: ViewBlock; theme: TemplateProps['theme'] }) {
  return (
    <section>
      {block.title ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ flex: 1, borderTop: `1px solid ${theme.primaryColor}` }} />
          <Tx text={block.title} font={theme.headingFont} style={{ fontSize: sectionTitleSize(theme.headingSize), color: theme.primaryColor }} />
          <div style={{ flex: 1, borderTop: theme.dividerStyle === 'double' ? `3px double ${theme.primaryColor}` : `1px solid ${theme.primaryColor}` }} />
        </div>
      ) : null}
      <div>
        {block.rows.map((row) => (
          <div key={row.label} style={{ display: 'flex', gap: 12, borderBottom: `1px solid ${theme.borderColor}`, padding: '4px 0' }}>
            <div style={{ width: 210, flex: 'none' }}>
              <Tx text={row.label} font={theme.fontFamily} style={{ fontSize: theme.bodySize - 1, color: theme.secondaryColor }} />
            </div>
            <Tx text={row.value} font={theme.fontFamily} style={{ fontSize: theme.bodySize }} />
          </div>
        ))}
      </div>
      {block.text ? (
        <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize, lineHeight: 1.5, marginTop: 6 }} />
      ) : null}
    </section>
  );
}

export function ClassicElegantTemplate({ view, theme, language }: TemplateProps) {
  const gap = spacingPx(theme.sectionSpacing);
  const frame = photoFrame(theme.photoSize);
  const showPhoto = Boolean(theme.showPhoto && view.photo);
  const width = 680;
  const name = view.name || translate(language, 'preview.yourName');
  const align = photoFlexJustify(theme.photoPosition);

  return (
    <TemplateShell
      blocks={view.blocks}
      measureWidth={width}
      gap={gap}
      budgetKey={`classic-${gap}-${showPhoto}-${align}-${theme.bodySize}`}
      maxHeightForPage={(page) => A4_HEIGHT - 100 - (page === 0 ? 70 + (showPhoto ? frame.height * 0.6 : 0) : 28)}
      renderBlock={(block) => <BlockView block={block} theme={theme} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template="classic" style={pageBox(theme, { padding: '36px 46px' })}>
          {theme.borderStyle !== 'none' ? (
            <div
              style={{
                position: 'absolute',
                inset: 16,
                border: theme.borderStyle === 'double' || theme.borderStyle === 'ornate' ? `4px double ${theme.borderColor}` : `1px solid ${theme.borderColor}`,
                pointerEvents: 'none',
              }}
            />
          ) : null}
          {pageIndex === 0 ? (
            <header style={{ textAlign: 'center', marginBottom: 12 }}>
              <Tx text={translate(language, 'doc.title')} font={theme.fontFamily} style={{ letterSpacing: '0.22em', fontSize: 11, textTransform: 'uppercase', color: theme.secondaryColor }} />
              <Tx as="h1" text={name} font={theme.headingFont} style={{ fontSize: theme.headingSize, marginTop: 6, opacity: view.name ? 1 : 0.4, lineHeight: 1.1 }} />
              {view.tagline ? <Tx text={view.tagline} font={theme.fontFamily} style={{ display: 'block', marginTop: 4, fontSize: 13 }} /> : null}
              {showPhoto && view.photo ? (
                <div style={{ display: 'flex', justifyContent: align, marginTop: 10 }}>
                  <Portrait theme={theme} src={view.photo} width={frame.width * 0.86} height={frame.height * 0.86} radius={2} border={`1px solid ${theme.borderColor}`} />
                </div>
              ) : null}
            </header>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `1px solid ${theme.primaryColor}`, marginBottom: 10, paddingBottom: 4 }}>
              <Tx text={name} font={theme.headingFont} style={{ fontSize: 16 }} />
              <Tx text={translate(language, 'doc.title')} font={theme.fontFamily} style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' }} />
            </div>
          )}
          {stackBlocks(pageBlocks, gap, (block) => (
            <BlockView block={block} theme={theme} />
          ))}
          <PageMark pageIndex={pageIndex} pageCount={pageCount} language={language} color={theme.secondaryColor} />
        </article>
      )}
    />
  );
}
