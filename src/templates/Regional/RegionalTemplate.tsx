import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, photoFrame, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { PageMark, Portrait, TemplateShell, Tx, pageBox } from '@/templates/shell/TemplateShell';
import { photoHeaderDirection } from '@/utils/photoLayout';
import type { TemplateProps } from '@/templates/types';

function BlockTable({ block, theme }: { block: ViewBlock; theme: TemplateProps['theme'] }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 0 }}>
      <tbody>
        {block.title ? (
          <tr>
            <th colSpan={2} style={{ background: theme.primaryColor, color: '#fffdf6', textAlign: 'left', padding: '5px 8px', fontWeight: 650 }}>
              <Tx text={block.title} font={theme.headingFont} style={{ fontSize: 15 }} />
            </th>
          </tr>
        ) : null}
        {block.rows.map((row) => (
          <tr key={row.label}>
            <td style={{ width: '34%', border: `1px solid ${theme.borderColor}`, padding: '4px 8px', background: '#fff6d8', verticalAlign: 'top' }}>
              <Tx text={row.label} font={theme.fontFamily} style={{ fontSize: theme.bodySize, fontWeight: 700 }} />
            </td>
            <td style={{ border: `1px solid ${theme.borderColor}`, padding: '4px 8px', verticalAlign: 'top' }}>
              <Tx text={row.value} font={theme.fontFamily} style={{ fontSize: theme.bodySize }} />
            </td>
          </tr>
        ))}
        {block.text ? (
          <tr>
            <td colSpan={2} style={{ border: `1px solid ${theme.borderColor}`, padding: '6px 8px' }}>
              <Tx text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize, lineHeight: 1.45 }} />
            </td>
          </tr>
        ) : null}
      </tbody>
    </table>
  );
}

export function RegionalTemplate({ view, theme, language }: TemplateProps) {
  const gap = 0;
  const frame = photoFrame('sm');
  const showPhoto = Boolean(theme.showPhoto && view.photo);
  const width = 710;
  const name = view.name || translate(language, 'preview.yourName');

  return (
    <TemplateShell
      blocks={view.blocks}
      measureWidth={width}
      gap={gap}
      budgetKey={`regional-${showPhoto}-${theme.bodySize}-${spacingPx(theme.sectionSpacing)}`}
      maxHeightForPage={(page) => A4_HEIGHT - (page === 0 ? 168 : 78)}
      renderBlock={(block) => <BlockTable block={block} theme={theme} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template="regional" style={pageBox(theme, { padding: 16 })}>
          <div style={{ border: theme.borderStyle === 'none' ? undefined : `8px solid ${theme.borderColor}`, height: '100%', boxSizing: 'border-box', padding: 8, position: 'relative' }}>
            <div style={{ border: `3px solid ${theme.secondaryColor}`, height: '100%', boxSizing: 'border-box', padding: '10px 12px 24px' }}>
              {pageIndex === 0 ? (
                <header style={{ display: 'flex', justifyContent: 'space-between', gap: 8, background: theme.secondaryColor, padding: 8, marginBottom: 8, flexDirection: photoHeaderDirection(theme.photoPosition) }}>
                  <div>
                    <Tx text={translate(language, 'ornament.regional')} font={theme.headingFont} style={{ display: 'block', fontSize: 22, color: theme.primaryColor, lineHeight: 1.1 }} />
                    <Tx as="h1" text={name} font={theme.fontFamily} style={{ display: 'block', fontSize: theme.headingSize, fontWeight: 700, marginTop: 4, opacity: view.name ? 1 : 0.5 }} />
                    {view.tagline ? <Tx text={view.tagline} font={theme.fontFamily} style={{ display: 'block', marginTop: 2, fontSize: 13 }} /> : null}
                  </div>
                  {showPhoto && view.photo ? (
                    <Portrait theme={theme} src={view.photo} width={frame.width * 0.82} height={frame.height * 0.82} radius={0} border={`2px solid ${theme.primaryColor}`} />
                  ) : null}
                </header>
              ) : (
                <div style={{ background: theme.primaryColor, color: '#fff', padding: '6px 8px', marginBottom: 8 }}>
                  <Tx text={name} font={theme.fontFamily} style={{ fontWeight: 700 }} />
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {pageBlocks.map((block) => (
                  <BlockTable key={block.key} block={block} theme={theme} />
                ))}
              </div>
            </div>
          </div>
          <PageMark pageIndex={pageIndex} pageCount={pageCount} language={language} color={theme.primaryColor} />
        </article>
      )}
    />
  );
}
