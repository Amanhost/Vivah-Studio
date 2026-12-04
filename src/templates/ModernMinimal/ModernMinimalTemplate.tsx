import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, photoFrame, sectionTitleSize, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { PageMark, Portrait, Rule, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import { photoHeaderDirection } from '@/utils/photoLayout';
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
            fontSize: sectionTitleSize(theme.headingSize) - 2,
            letterSpacing: '0.16em',
            color: theme.secondaryColor,
            marginBottom: 8,
          }}
        />
      ) : null}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {block.rows.map((row) => (
          <div key={row.label}>
            <Tx text={row.label} font={theme.fontFamily} style={{ display: 'block', fontSize: 11, color: theme.secondaryColor }} />
            <Tx text={row.value} font={theme.fontFamily} style={{ display: 'block', fontSize: theme.bodySize, lineHeight: 1.45 }} />
          </div>
        ))}
      </div>
      {block.text ? (
        <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize, lineHeight: 1.6, marginTop: 6 }} />
      ) : null}
      <Rule color={theme.borderColor} style={theme.dividerStyle} />
    </section>
  );
}

export function ModernMinimalTemplate({ view, theme, language }: TemplateProps) {
  const gap = spacingPx(theme.sectionSpacing) + 6;
  const frame = photoFrame(theme.photoSize);
  const showPhoto = Boolean(theme.showPhoto && view.photo);
  const width = 690;
  const name = view.name || translate(language, 'preview.yourName');
  const photoSide = theme.photoPosition;
  const direction = photoHeaderDirection(photoSide);

  return (
    <TemplateShell
      blocks={view.blocks}
      measureWidth={width}
      gap={gap}
      budgetKey={`minimal-${gap}-${showPhoto}-${frame.height}-${photoSide}-${theme.bodySize}`}
      maxHeightForPage={(page) => A4_HEIGHT - 88 - (page === 0 ? 120 + (showPhoto ? 8 : 0) : 36)}
      renderBlock={(block) => <BlockView block={block} theme={theme} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template="minimal" style={pageBox(theme, { padding: '48px 52px 40px' })}>
          {theme.borderStyle !== 'none' ? (
            <div style={{ position: 'absolute', inset: 18, border: `1px solid ${theme.borderColor}`, pointerEvents: 'none' }} />
          ) : null}
          {pageIndex === 0 ? (
            <header
              style={{
                display: 'flex',
                flexDirection: direction,
                justifyContent: 'space-between',
                alignItems: photoSide === 'center' || photoSide === 'header' ? 'center' : 'flex-end',
                gap: 24,
                marginBottom: 28,
                textAlign: photoSide === 'center' ? 'center' : 'left',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1, minWidth: 220 }}>
                <Tx
                  as="h1"
                  text={name}
                  font={theme.headingFont}
                  style={{ fontSize: theme.headingSize, fontWeight: 500, letterSpacing: '-0.03em', lineHeight: 1.05, opacity: view.name ? 1 : 0.4 }}
                />
                {view.tagline ? (
                  <Tx text={view.tagline} font={theme.fontFamily} style={{ display: 'block', marginTop: 10, color: theme.secondaryColor, fontSize: 13 }} />
                ) : null}
              </div>
              {showPhoto && view.photo ? (
                <Portrait theme={theme} src={view.photo} width={frame.width} height={frame.height} radius={2} />
              ) : null}
            </header>
          ) : (
            <Tx text={name} font={theme.headingFont} style={{ display: 'block', fontSize: 16, marginBottom: 16, letterSpacing: '0.08em', textTransform: 'uppercase' }} />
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
