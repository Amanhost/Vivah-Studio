import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, A4_WIDTH, photoFrame, sectionTitleSize, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { GeoBand } from '@/templates/art';
import { PageMark, Portrait, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import { photoFlexJustify } from '@/utils/photoLayout';
import type { TemplateProps } from '@/templates/types';

function BlockView({ block, theme }: { block: ViewBlock; theme: TemplateProps['theme'] }) {
  return (
    <section style={{ border: `1px solid ${theme.secondaryColor}`, padding: '8px 10px' }}>
      {block.title ? (
          <Tx
          text={block.title.toLocaleUpperCase()}
          font={theme.headingFont}
          style={{
            display: 'block',
            fontSize: sectionTitleSize(theme.headingSize),
            letterSpacing: '0.12em',
            color: theme.primaryColor,
            marginBottom: 6,
          }}
        />
      ) : null}
      {block.rows.map((row) => (
        <div key={row.label} style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
          <div style={{ width: 150, flex: 'none' }}>
            <Tx text={row.label} font={theme.fontFamily} style={{ fontSize: theme.bodySize - 1, color: theme.primaryColor }} />
          </div>
          <Tx text={row.value} font={theme.fontFamily} style={{ fontSize: theme.bodySize, flex: 1 }} />
        </div>
      ))}
      {block.text ? (
        <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize, lineHeight: 1.5, marginTop: 4 }} />
      ) : null}
    </section>
  );
}

export function MuslimTemplate({ view, theme, language }: TemplateProps) {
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
      budgetKey={`muslim-${gap}-${showPhoto}-${frame.height}-${theme.bodySize}-${theme.showDecorations}`}
      maxHeightForPage={(page) => A4_HEIGHT - 80 - (page === 0 ? 150 + (showPhoto ? frame.height * 0.45 : 0) : 36)}
      renderBlock={(block) => <BlockView block={block} theme={theme} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template="muslim" style={pageBox(theme)}>
          {pageIndex === 0 ? <GeoBand primary={theme.primaryColor} secondary={theme.secondaryColor} /> : (
            <div style={{ height: 16, background: theme.primaryColor }} />
          )}
          {theme.borderStyle !== 'none' ? (
            <div
              style={{
                position: 'absolute',
                inset: 10,
                border: `1px solid ${theme.secondaryColor}`,
                pointerEvents: 'none',
              }}
            />
          ) : null}
          <div style={{ padding: '16px 46px 36px', textAlign: 'center' }}>
            {pageIndex === 0 && theme.showDecorations ? (
              <Tx
                text={translate(language, 'ornament.muslim')}
                font="Noto Naskh Arabic"
                style={{ fontSize: 22, color: theme.primaryColor, display: 'block', marginTop: 8 }}
              />
            ) : null}
            {pageIndex === 0 && showPhoto && view.photo ? (
              <div style={{ display: 'flex', justifyContent: photoFlexJustify(theme.photoPosition), margin: '10px 0' }}>
                <Portrait theme={theme} src={view.photo} width={frame.width} height={frame.height} radius="90px 90px 12px 12px" border={`3px solid ${theme.secondaryColor}`} />
              </div>
            ) : null}
            <Tx
              as="h1"
              text={name}
              font={theme.headingFont}
              style={{ fontSize: pageIndex === 0 ? theme.headingSize : 20, color: theme.primaryColor, opacity: view.name ? 1 : 0.45, lineHeight: 1.15 }}
            />
            {pageIndex === 0 && view.tagline ? (
              <Tx text={view.tagline} font={theme.fontFamily} style={{ display: 'block', margin: '4px 0 10px', fontSize: 14 }} />
            ) : null}
            <div style={{ textAlign: 'left', marginTop: 8 }}>
              {stackBlocks(pageBlocks, gap, (block) => (
                <BlockView block={block} theme={theme} />
              ))}
            </div>
          </div>
          <svg width={A4_WIDTH} height="28" viewBox={`0 0 ${A4_WIDTH} 28`} style={{ position: 'absolute', bottom: 0, left: 0 }} aria-hidden>
            <rect width={A4_WIDTH} height="28" fill={theme.primaryColor} />
            <g fill="none" stroke={theme.secondaryColor}>
              {Array.from({ length: 16 }, (_, index) => (
                <polygon key={index} points={`${24 + index * 48},6 ${36 + index * 48},14 ${24 + index * 48},22 ${12 + index * 48},14`} />
              ))}
            </g>
          </svg>
          <PageMark pageIndex={pageIndex} pageCount={pageCount} language={language} color={theme.secondaryColor} />
        </article>
      )}
    />
  );
}
