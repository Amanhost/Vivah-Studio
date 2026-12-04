import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, photoFrame, sectionTitleSize, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { PageMark, Portrait, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import { photoFlexJustify } from '@/utils/photoLayout';
import type { TemplateProps } from '@/templates/types';

function BlockView({ block, theme }: { block: ViewBlock; theme: TemplateProps['theme'] }) {
  return (
    <section style={{ textAlign: 'center' }}>
      {block.title ? (
        <div style={{ marginBottom: 8 }}>
          <Tx text={block.title.toLocaleUpperCase()} font={theme.headingFont} style={{ fontSize: sectionTitleSize(theme.headingSize), letterSpacing: '0.18em', color: theme.primaryColor }} />
          {theme.dividerStyle !== 'none' ? (
            <div style={{ width: 72, margin: '6px auto 0', borderTop: `2px solid ${theme.primaryColor}`, borderBottom: theme.dividerStyle === 'double' ? `1px solid ${theme.primaryColor}` : undefined, height: theme.dividerStyle === 'double' ? 4 : 0 }} />
          ) : null}
        </div>
      ) : null}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, textAlign: 'left' }}>
        {block.rows.map((row) => (
          <div key={row.label} style={{ width: '48%', borderBottom: `1px solid ${theme.secondaryColor}`, paddingBottom: 3, boxSizing: 'border-box' }}>
            <Tx text={row.label.toLocaleUpperCase()} font={theme.fontFamily} style={{ display: 'block', fontSize: 11, letterSpacing: '0.06em', color: theme.primaryColor }} />
            <Tx text={row.value} font={theme.fontFamily} style={{ fontSize: theme.bodySize, lineHeight: 1.35 }} />
          </div>
        ))}
      </div>
      {block.text ? (
        <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize, lineHeight: 1.5, marginTop: 8, textAlign: 'left' }} />
      ) : null}
    </section>
  );
}

export function RoyalGoldTemplate({ view, theme, language }: TemplateProps) {
  const gap = spacingPx(theme.sectionSpacing);
  const frame = photoFrame(theme.photoSize);
  const showPhoto = Boolean(theme.showPhoto && view.photo);
  const width = 680;
  const name = view.name || translate(language, 'preview.yourName');
  const banner = 112;
  const photoBlock = showPhoto ? frame.height + 16 : 0;

  return (
    <TemplateShell
      blocks={view.blocks}
      measureWidth={width}
      gap={gap}
      budgetKey={`royal-${gap}-${showPhoto}-${frame.height}-${theme.bodySize}`}
      maxHeightForPage={(page) =>
        page === 0
          ? A4_HEIGHT - banner - photoBlock - 16 - 44 - (view.tagline ? 36 : 0)
          : A4_HEIGHT - 56 - 22 - 44
      }
      renderBlock={(block) => <BlockView block={block} theme={theme} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template="royal" style={pageBox(theme)}>
          {theme.borderStyle !== 'none' ? (
            <div
              style={{
                position: 'absolute',
                inset: 10,
                border: `2px solid ${theme.borderColor}`,
                outline: theme.borderStyle === 'double' || theme.borderStyle === 'ornate' ? `1px solid ${theme.secondaryColor}` : undefined,
                outlineOffset: -6,
                pointerEvents: 'none',
              }}
            />
          ) : null}
          {pageIndex === 0 ? (
            <header style={{ background: '#241c14', color: theme.secondaryColor, textAlign: 'center', padding: '22px 40px 18px' }}>
              <Tx text={translate(language, 'doc.title').toLocaleUpperCase()} font={theme.headingFont} style={{ letterSpacing: '0.28em', fontSize: 12 }} />
              <Tx
                as="h1"
                text={name}
                font={theme.headingFont}
                style={{ display: 'block', marginTop: 8, fontSize: Math.min(theme.headingSize, 32), color: '#f3e6c4', opacity: view.name ? 1 : 0.55, lineHeight: 1.15 }}
              />
            </header>
          ) : (
            <div style={{ background: '#241c14', color: '#f3e6c4', textAlign: 'center', padding: '14px 20px' }}>
              <Tx text={name} font={theme.headingFont} style={{ letterSpacing: '0.12em', fontSize: 16 }} />
            </div>
          )}
          {pageIndex === 0 && showPhoto && view.photo ? (
            <div style={{ display: 'flex', justifyContent: photoFlexJustify(theme.photoPosition), marginTop: -28 }}>
              <Portrait theme={theme} src={view.photo} width={frame.width - 10} height={frame.height - 16} radius="50%" border={`4px solid ${theme.primaryColor}`} />
            </div>
          ) : null}
          <div style={{ padding: pageIndex === 0 ? '16px 48px 40px' : '22px 48px 40px' }}>
            {pageIndex === 0 && view.tagline ? (
              <Tx text={view.tagline} font={theme.fontFamily} style={{ display: 'block', textAlign: 'center', marginBottom: 12, color: theme.primaryColor }} />
            ) : null}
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
