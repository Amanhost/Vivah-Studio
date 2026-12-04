import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, A4_WIDTH, photoFrame, sectionTitleSize, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { BiodataProfilePhoto } from '@/components/photo/BiodataProfilePhoto';
import { PageMark, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import { photoFlexJustify } from '@/utils/photoLayout';
import type { TemplateProps } from '@/templates/types';

function BlockView({ block, theme }: { block: ViewBlock; theme: TemplateProps['theme'] }) {
  return (
    <section>
      {block.title ? (
        <Tx
          text={block.title}
          font={theme.headingFont}
          style={{ display: 'block', fontSize: sectionTitleSize(theme.headingSize), fontStyle: 'italic', color: theme.primaryColor, marginBottom: 6 }}
        />
      ) : null}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {block.rows.map((row) => (
          <div key={row.label}>
            <Tx text={row.label.toLocaleUpperCase()} font={theme.fontFamily} style={{ fontSize: 12, letterSpacing: '0.08em', color: theme.secondaryColor, marginRight: 8 }} />
            <Tx text={row.value} font={theme.fontFamily} style={{ fontSize: theme.bodySize }} />
          </div>
        ))}
      </div>
      {block.text ? (
        <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize + 1, lineHeight: 1.55, marginTop: 6 }} />
      ) : null}
    </section>
  );
}

export function PhotoFocusedTemplate({ view, theme, language }: TemplateProps) {
  const gap = spacingPx(theme.sectionSpacing) + 4;
  const showPhoto = Boolean(theme.showPhoto && view.photo);
  const width = 680;
  const name = view.name || translate(language, 'preview.yourName');
  const frame = photoFrame(theme.photoSize);
  const framed = Boolean(theme.photoShape);
  const hero = showPhoto && !framed ? 520 : framed ? Math.max(280, frame.height + 96) : 210;

  return (
    <TemplateShell
      blocks={view.blocks}
      measureWidth={width}
      gap={gap}
      budgetKey={`photo-${gap}-${hero}-${theme.bodySize}`}
      maxHeightForPage={(page) => (page === 0 ? A4_HEIGHT - hero - 22 - 52 : A4_HEIGHT - 64 - 22 - 52)}
      renderBlock={(block) => <BlockView block={block} theme={theme} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template="photo" style={pageBox(theme)}>
          {pageIndex === 0 ? (
            <header style={{ height: hero, position: 'relative', background: theme.primaryColor, overflow: 'hidden' }}>
              {showPhoto && view.photo && !framed ? (
                <img src={view.photo} alt="" style={{ width: A4_WIDTH, height: hero, objectFit: 'cover', objectPosition: 'center top', display: 'block', maxWidth: 'none' }} />
              ) : null}
              {showPhoto && view.photo && framed ? (
                <div style={{ display: 'flex', justifyContent: photoFlexJustify(theme.photoPosition), padding: '28px 40px 0' }}>
                  <BiodataProfilePhoto src={view.photo} width={frame.width} height={frame.height} theme={theme} fallbackRadius={0} />
                </div>
              ) : null}
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '16px 40px 18px', background: 'rgba(20,14,12,0.72)' }}>
                <Tx text={translate(language, 'doc.title').toLocaleUpperCase()} font={theme.fontFamily} style={{ color: '#f4ece4', letterSpacing: '0.18em', fontSize: 12 }} />
                <Tx as="h1" text={name} font={theme.headingFont} style={{ display: 'block', color: '#fff', fontSize: theme.headingSize, lineHeight: 1.05, opacity: view.name ? 1 : 0.75 }} />
                {view.tagline ? <Tx text={view.tagline} font={theme.fontFamily} style={{ color: '#f4ece4', fontSize: 14 }} /> : null}
              </div>
            </header>
          ) : (
            <div style={{ padding: '22px 48px 0' }}>
              <Tx text={name} font={theme.headingFont} style={{ fontSize: 24 }} />
            </div>
          )}
          <div style={{ padding: '22px 52px 40px' }}>
            {stackBlocks(pageBlocks, gap, (block) => (
              <BlockView block={block} theme={theme} />
            ))}
          </div>
          <PageMark pageIndex={pageIndex} pageCount={pageCount} language={language} color={theme.secondaryColor} />
        </article>
      )}
    />
  );
}
