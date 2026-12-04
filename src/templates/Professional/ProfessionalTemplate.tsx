import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, photoFrame, sectionTitleSize, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { PageMark, Portrait, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import { photoHeaderDirection } from '@/utils/photoLayout';
import type { TemplateProps } from '@/templates/types';

function BlockView({ block, theme }: { block: ViewBlock; theme: TemplateProps['theme'] }) {
  return (
    <section>
      {block.title ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <div style={{ width: 14, height: 14, background: theme.secondaryColor }} />
          <Tx text={block.title} font={theme.headingFont} style={{ fontSize: sectionTitleSize(theme.headingSize), fontWeight: 650, letterSpacing: '-0.02em' }} />
        </div>
      ) : null}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {block.rows.map((row) => (
          <div key={row.label} style={{ width: '48%', boxSizing: 'border-box', background: '#ffffff', padding: '6px 8px', borderLeft: `2px solid ${theme.primaryColor}` }}>
            <Tx text={row.label.toLocaleUpperCase()} font={theme.fontFamily} style={{ display: 'block', fontSize: 10, letterSpacing: '0.08em', color: theme.secondaryColor }} />
            <Tx text={row.value} font={theme.fontFamily} style={{ fontSize: theme.bodySize, fontWeight: 600 }} />
          </div>
        ))}
      </div>
      {block.text ? (
        <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize, lineHeight: 1.5, marginTop: 8 }} />
      ) : null}
    </section>
  );
}

export function ProfessionalTemplate({ view, theme, language }: TemplateProps) {
  const gap = spacingPx(theme.sectionSpacing);
  const frame = photoFrame(theme.photoSize);
  const showPhoto = Boolean(theme.showPhoto && view.photo);
  const width = 680;
  const name = view.name || translate(language, 'preview.yourName');
  const direction = photoHeaderDirection(theme.photoPosition);

  return (
    <TemplateShell
      blocks={view.blocks}
      measureWidth={width}
      gap={gap}
      budgetKey={`professional-${gap}-${showPhoto}-${direction}-${theme.photoSize}-${theme.bodySize}`}
      maxHeightForPage={(page) => A4_HEIGHT - 70 - (page === 0 ? 150 : 48)}
      renderBlock={(block) => <BlockView block={block} theme={theme} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template="professional" style={pageBox(theme)}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, background: theme.primaryColor }} />
          <div style={{ padding: '32px 36px 36px 32px' }}>
            {pageIndex === 0 ? (
              <header style={{ display: 'flex', flexDirection: direction, justifyContent: 'space-between', gap: 18, marginBottom: 16, alignItems: 'center' }}>
                <div style={{ textAlign: theme.photoPosition === 'center' ? 'center' : 'left', flex: 1 }}>
                  <Tx text={translate(language, 'doc.title')} font={theme.fontFamily} style={{ fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', color: theme.secondaryColor }} />
                  <Tx as="h1" text={name} font={theme.headingFont} style={{ display: 'block', fontSize: theme.headingSize, lineHeight: 1.05, marginTop: 4, opacity: view.name ? 1 : 0.45 }} />
                  {view.tagline ? <Tx text={view.tagline} font={theme.fontFamily} style={{ display: 'block', marginTop: 8, fontSize: 13 }} /> : null}
                </div>
                {showPhoto && view.photo ? (
                  <Portrait theme={theme} src={view.photo} width={frame.width} height={frame.height} radius={6} />
                ) : null}
              </header>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `2px solid ${theme.primaryColor}`, marginBottom: 12, paddingBottom: 6 }}>
                <Tx text={name} font={theme.headingFont} style={{ fontSize: 18 }} />
                <Tx text={translate(language, 'doc.title')} font={theme.fontFamily} style={{ fontSize: 12 }} />
              </div>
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
