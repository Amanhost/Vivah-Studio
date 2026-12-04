import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, photoFrame, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { PageMark, Portrait, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import { photoLeadDirection } from '@/utils/photoLayout';
import type { TemplateProps } from '@/templates/types';

function BlockView({ block, theme }: { block: ViewBlock; theme: TemplateProps['theme'] }) {
  return (
    <section>
      {block.title ? (
          <Tx
          text={block.title.toLocaleUpperCase()}
          font={theme.headingFont}
          style={{
            display: 'block',
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.04em',
            borderBottom: `1px solid ${theme.primaryColor}`,
            marginBottom: 4,
            paddingBottom: 2,
          }}
        />
      ) : null}
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        {block.rows.map((row) => (
          <div key={row.label} style={{ width: '50%', boxSizing: 'border-box', padding: '1px 8px 1px 0' }}>
            <Tx text={`${row.label}: `} font={theme.fontFamily} style={{ fontSize: theme.bodySize - 1, fontWeight: 700 }} />
            <Tx text={row.value} font={theme.fontFamily} style={{ fontSize: theme.bodySize - 1 }} />
          </div>
        ))}
      </div>
      {block.text ? (
        <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize - 1, lineHeight: 1.4, marginTop: 3 }} />
      ) : null}
    </section>
  );
}

export function SimpleTemplate({ view, theme, language }: TemplateProps) {
  const gap = Math.max(4, spacingPx(theme.sectionSpacing) - 4);
  const frame = photoFrame('sm');
  const showPhoto = Boolean(theme.showPhoto && view.photo);
  const width = 730;
  const name = view.name || translate(language, 'preview.yourName');
  const direction = photoLeadDirection(theme.photoPosition);

  return (
    <TemplateShell
      blocks={view.blocks}
      measureWidth={width}
      gap={gap}
      budgetKey={`simple-${gap}-${showPhoto}-${direction}-${theme.photoSize}-${theme.bodySize}`}
      maxHeightForPage={(page) => A4_HEIGHT - 58 - (page === 0 ? 78 : 32)}
      renderBlock={(block) => <BlockView block={block} theme={theme} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template="simple" style={pageBox(theme, { padding: '18px 22px 28px' })}>
          {theme.borderStyle !== 'none' ? (
            <div style={{ position: 'absolute', inset: 8, border: `1px solid ${theme.borderColor}`, pointerEvents: 'none' }} />
          ) : null}
          {pageIndex === 0 ? (
            <header style={{ display: 'flex', flexDirection: direction, gap: 12, alignItems: 'center', marginBottom: 8, justifyContent: theme.photoPosition === 'center' || theme.photoPosition === 'header' ? 'center' : 'flex-start' }}>
              {showPhoto && view.photo ? <Portrait theme={theme} src={view.photo} width={frame.width * 0.78} height={frame.height * 0.78} radius={2} /> : null}
              <div>
                <Tx text={translate(language, 'doc.title')} font={theme.fontFamily} style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase' }} />
                <Tx as="h1" text={name} font={theme.headingFont} style={{ fontSize: theme.headingSize, lineHeight: 1.05, opacity: view.name ? 1 : 0.45 }} />
                {view.tagline ? <Tx text={view.tagline} font={theme.fontFamily} style={{ display: 'block', fontSize: 12 }} /> : null}
              </div>
            </header>
          ) : (
            <Tx text={name} font={theme.headingFont} style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 6 }} />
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
