import type { CSSProperties } from 'react';
import { A4_HEIGHT, photoFrame, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { CornerFlourish, GeoStar, Hairline, LeafSprig, MandalaMark } from '@/templates/studio/ornaments';
import type { StudioDesign } from '@/templates/studio/catalog';
import { PageMark, Portrait, Rule, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import type { TemplateProps } from '@/templates/types';
import type { BackgroundMotif, ThemeSettings } from '@/types/theme';
import type { ViewBlock } from '@/view/buildViewModel';

function motifOf(theme: ThemeSettings, design: StudioDesign): BackgroundMotif {
  return theme.backgroundMotif ?? design.motif;
}

function Backdrop({ theme, motif }: { theme: ThemeSettings; motif: BackgroundMotif }) {
  if (motif === 'solid') return null;
  const common: CSSProperties = { position: 'absolute', inset: 0, pointerEvents: 'none' };
  if (motif === 'gradient') {
    return <div style={{ ...common, background: `linear-gradient(180deg, ${theme.backgroundColor} 0%, ${theme.secondaryColor}22 100%)` }} />;
  }
  if (motif === 'paper') {
    return <div style={{ ...common, backgroundImage: 'radial-gradient(rgba(80,60,40,0.05) 0.6px, transparent 0.6px)', backgroundSize: '7px 7px' }} />;
  }
  if (motif === 'floral') {
    return (
      <svg style={common} viewBox="0 0 794 1123" preserveAspectRatio="none" aria-hidden>
        <circle cx="40" cy="80" r="50" fill={theme.secondaryColor} opacity="0.08" />
        <circle cx="760" cy="1040" r="70" fill={theme.primaryColor} opacity="0.06" />
      </svg>
    );
  }
  if (motif === 'geometric') {
    return (
      <svg style={common} viewBox="0 0 794 1123" preserveAspectRatio="none" aria-hidden>
        <path d="M0 0h80L0 80zM794 1123h-80l80-80z" fill={theme.primaryColor} opacity="0.06" />
      </svg>
    );
  }
  return <div style={{ ...common, boxShadow: `inset 0 0 0 10px ${theme.secondaryColor}22` }} />;
}

function Ornament({ design, color }: { design: StudioDesign; color: string }) {
  if (design.ornament === 'none') return null;
  if (design.ornament === 'floral') return <LeafSprig color={color} />;
  if (design.ornament === 'geo') return <GeoStar color={color} />;
  if (design.ornament === 'mandala') return <MandalaMark color={color} />;
  if (design.ornament === 'corners') return <CornerFlourish color={color} />;
  return <Hairline color={color} />;
}

function SectionBlock({ block, theme, design }: { block: ViewBlock; theme: ThemeSettings; design: StudioDesign }) {
  const title = block.title ? (
    <Tx text={block.title} font={theme.headingFont} style={{ fontSize: 15, color: theme.primaryColor, letterSpacing: design.chrome === 'index' ? '0.14em' : '0.04em', textTransform: design.chrome === 'index' ? 'uppercase' : undefined }} />
  ) : null;
  const rows = block.rows.map((row) => (
    <div
      key={row.label}
      className="biodata-field"
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 42%) minmax(0, 1fr)',
        columnGap: 12,
        alignItems: 'start',
        padding: design.chrome === 'table' ? '4px 0' : '2px 0',
        borderBottom: design.chrome === 'table' ? `1px solid ${theme.borderColor}33` : undefined,
      }}
    >
      <Tx text={row.label} font={theme.fontFamily} style={{ color: theme.secondaryColor, fontSize: theme.bodySize, minWidth: 0 }} />
      <Tx text={row.value} font={theme.fontFamily} style={{ textAlign: 'right', fontSize: theme.bodySize, minWidth: 0 }} />
    </div>
  ));
  const body = (
    <>
      {title}
      {design.chrome === 'rules' && block.title ? <Rule color={theme.primaryColor} style={theme.dividerStyle} /> : null}
      <div style={{ marginTop: 6 }}>{rows}</div>
      {block.text ? <Tx as="p" text={block.text} font={theme.fontFamily} style={{ marginTop: 6, fontSize: theme.bodySize, lineHeight: 1.45 }} /> : null}
    </>
  );
  if (design.chrome === 'cards') {
    return <section style={{ border: `1px solid ${theme.borderColor}55`, padding: '8px 10px', background: theme.backgroundColor }}>{body}</section>;
  }
  return <section>{body}</section>;
}

function Photo({ view, theme, design }: TemplateProps & { design: StudioDesign }) {
  if (!theme.showPhoto || !view.photo) return null;
  const frame = photoFrame(theme.photoSize);
  const radius = design.photo === 'circle' ? '50%' : design.collection === 'pastel' ? 18 : 2;
  return <Portrait theme={theme} src={view.photo} width={design.photo === 'rail' ? frame.width : frame.width * 0.86} height={design.photo === 'rail' ? frame.height : frame.height * 0.86} radius={radius} border={`2px solid ${theme.secondaryColor}`} />;
}

export function StudioSheet({ view, theme, language, design }: TemplateProps & { design: StudioDesign }) {
  const gap = spacingPx(theme.sectionSpacing);
  const pad = theme.pageMargin ?? design.pad;
  const name = view.name || translate(language, 'preview.yourName');
  const motif = motifOf(theme, design);
  const rail = design.photo === 'rail' || design.collection === 'executive' || design.collection === 'portrait';
  const width = rail ? 470 : 794 - pad * 2;

  return (
    <TemplateShell
      blocks={view.blocks}
      measureWidth={width}
      gap={gap}
      budgetKey={`${design.id}-${gap}-${pad}-${theme.bodySize}-${theme.showPhoto}-${design.chrome}`}
      maxHeightForPage={(page) => A4_HEIGHT - pad * 2 - (page === 0 ? 150 : 48)}
      renderBlock={(block) => <SectionBlock block={block} theme={theme} design={design} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template={design.id} style={pageBox(theme)}>
          <Backdrop theme={theme} motif={motif} />
          {theme.borderStyle !== 'none' ? (
            <div style={{ position: 'absolute', inset: 14, border: theme.borderStyle === 'double' ? `4px double ${theme.borderColor}` : `1px solid ${theme.borderColor}`, pointerEvents: 'none' }} />
          ) : null}
          {theme.showDecorations && design.ornament === 'corners' ? (
            <>
              <div style={{ position: 'absolute', left: 18, top: 18 }}><CornerFlourish color={theme.secondaryColor} /></div>
              <div style={{ position: 'absolute', right: 18, bottom: 18, transform: 'rotate(180deg)' }}><CornerFlourish color={theme.secondaryColor} /></div>
            </>
          ) : null}
          <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: rail && pageIndex === 0 ? 'row' : 'column', padding: pad, boxSizing: 'border-box' }}>
            {rail && pageIndex === 0 ? (
              <aside style={{ width: 220, flex: 'none', marginRight: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <Photo view={view} theme={theme} language={language} design={design} />
                <Tx as="h1" text={name} font={theme.headingFont} style={{ fontSize: Math.min(theme.headingSize, 32), textAlign: 'center', color: theme.primaryColor, lineHeight: 1.1 }} />
              </aside>
            ) : null}
            <div style={{ flex: 1, minWidth: 0 }}>
              {pageIndex === 0 && !rail ? (
                <header style={{ textAlign: design.header === 'split' || design.photo === 'left' ? 'left' : 'center', marginBottom: 12, display: 'flex', flexDirection: design.photo === 'left' ? 'row' : design.photo === 'right' ? 'row-reverse' : 'column', gap: 12, alignItems: design.header === 'band' ? 'center' : 'center', justifyContent: 'space-between' }}>
                  {design.header === 'band' ? (
                    <div style={{ background: theme.primaryColor, color: theme.backgroundColor, padding: '8px 12px', width: '100%' }}>
                      <Tx text={translate(language, 'doc.title')} font={theme.fontFamily} style={{ fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase' }} />
                    </div>
                  ) : null}
                  <div style={{ flex: 1 }}>
                    {theme.showDecorations ? <div style={{ display: 'flex', justifyContent: design.header === 'split' ? 'flex-start' : 'center' }}><Ornament design={design} color={theme.secondaryColor} /></div> : null}
                    <Tx as="h1" text={name} font={theme.headingFont} style={{ fontSize: design.header === 'type' ? theme.headingSize + 8 : theme.headingSize, lineHeight: 1.05, color: theme.primaryColor, opacity: view.name ? 1 : 0.45 }} />
                    {view.tagline ? <Tx text={view.tagline} font={theme.fontFamily} style={{ display: 'block', marginTop: 4, fontSize: 13 }} /> : null}
                  </div>
                  {design.photo !== 'rail' ? <Photo view={view} theme={theme} language={language} design={design} /> : null}
                </header>
              ) : null}
              {pageIndex > 0 ? (
                <Tx text={name} font={theme.headingFont} style={{ display: 'block', marginBottom: 8, color: theme.primaryColor, fontSize: 16 }} />
              ) : null}
              <div style={design.columns === 2 ? { display: 'grid', gridTemplateColumns: '1fr 1fr', gap } : undefined}>
                {design.columns === 2
                  ? pageBlocks.map((block) => <SectionBlock key={block.key} block={block} theme={theme} design={design} />)
                  : stackBlocks(pageBlocks, gap, (block) => <SectionBlock block={block} theme={theme} design={design} />)}
              </div>
            </div>
          </div>
          <PageMark pageIndex={pageIndex} pageCount={pageCount} language={language} color={theme.secondaryColor} />
        </article>
      )}
    />
  );
}
