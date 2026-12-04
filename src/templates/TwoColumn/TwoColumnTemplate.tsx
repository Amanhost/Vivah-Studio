import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ViewBlock } from '@/view/buildViewModel';
import { A4_HEIGHT, photoFrame, sectionTitleSize, spacingPx } from '@/constants/a4';
import { translate } from '@/i18n';
import { PageMark, Portrait, TemplateShell, Tx, pageBox, stackBlocks } from '@/templates/shell/TemplateShell';
import { photoFlexJustify } from '@/utils/photoLayout';
import type { TemplateProps } from '@/templates/types';
import type { SectionId } from '@/types/biodata';

const SIDEBAR: SectionId[] = ['personal', 'contact'];

function MainBlock({ block, theme }: { block: ViewBlock; theme: TemplateProps['theme'] }) {
  return (
    <section>
      {block.title ? (
        <Tx
          text={block.title}
          font={theme.headingFont}
          style={{ display: 'block', fontSize: sectionTitleSize(theme.headingSize), marginBottom: 6, color: theme.primaryColor }}
        />
      ) : null}
      {block.rows.map((row) => (
        <div key={row.label} style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
          <div style={{ width: 120, flex: 'none' }}>
            <Tx text={row.label} font={theme.fontFamily} style={{ fontSize: 11, color: '#5c6b62' }} />
          </div>
          <Tx text={row.value} font={theme.fontFamily} style={{ fontSize: theme.bodySize, flex: 1 }} />
        </div>
      ))}
      {block.text ? <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: theme.bodySize, lineHeight: 1.5 }} /> : null}
    </section>
  );
}

function SideList({ blocks, theme }: { blocks: ViewBlock[]; theme: TemplateProps['theme'] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {blocks.map((block) => (
        <section key={block.key}>
          {block.title ? (
            <Tx text={block.title} font={theme.headingFont} style={{ display: 'block', fontSize: 13, marginBottom: 4, color: theme.secondaryColor }} />
          ) : null}
          {block.rows.map((row) => (
            <div key={row.label} style={{ marginBottom: 4 }}>
              <Tx text={row.label} font={theme.fontFamily} style={{ display: 'block', fontSize: 10, opacity: 0.75 }} />
              <Tx text={row.value} font={theme.fontFamily} style={{ fontSize: 12, lineHeight: 1.35 }} />
            </div>
          ))}
          {block.text ? <Tx as="p" text={block.text} font={theme.fontFamily} style={{ fontSize: 12, lineHeight: 1.4 }} /> : null}
        </section>
      ))}
    </div>
  );
}

function useSidebarFit(blocks: ViewBlock[], budget: number, width: number, theme: TemplateProps['theme']) {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(blocks.length);
  const signature = blocks.map((block) => `${block.key}:${block.rows.length}:${block.text ?? ''}`).join('|');

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let used = 0;
    let fit = 0;
    for (const child of Array.from(root.children) as HTMLElement[]) {
      const height = Math.ceil(child.getBoundingClientRect().height) + 10;
      if (fit > 0 && used + height > budget) break;
      used += height;
      fit += 1;
    }
    setCount((current) => (current === fit ? current : fit));
  }, [signature, budget, width]);

  const measure =
    typeof document === 'undefined'
      ? null
      : createPortal(
          <div aria-hidden style={{ position: 'fixed', left: 0, top: 0, width: 0, height: 0, overflow: 'hidden' }}>
            <div ref={ref} style={{ width }}>
              {blocks.map((block) => (
                <div key={block.key}>
                  <SideList blocks={[block]} theme={theme} />
                </div>
              ))}
            </div>
          </div>,
          document.body,
        );

  return { count, measure };
}

export function TwoColumnTemplate({ view, theme, language }: TemplateProps) {
  const gap = spacingPx(theme.sectionSpacing);
  const frame = photoFrame(theme.photoSize);
  const showPhoto = Boolean(theme.showPhoto && view.photo);
  const sidebarBlocks = view.blocks.filter((block) => SIDEBAR.includes(block.sectionId));
  const restBlocks = view.blocks.filter((block) => !SIDEBAR.includes(block.sectionId));
  const photoH = showPhoto ? frame.height + 16 : 0;
  const sidebarBudget = A4_HEIGHT - 48 - photoH - (view.tagline ? 92 : 64);
  const { count: sidebarCount, measure } = useSidebarFit(sidebarBlocks, sidebarBudget, 232, theme);
  const fittedSidebar = sidebarBlocks.slice(0, sidebarCount);
  const spilled = sidebarBlocks.slice(sidebarCount);
  const mainBlocks = [...spilled, ...restBlocks];
  const width = 470;
  const name = view.name || translate(language, 'preview.yourName');

  return (
    <>
    {measure}
    <TemplateShell
      blocks={mainBlocks}
      measureWidth={width}
      gap={gap}
      budgetKey={`columns-${gap}-${showPhoto}-${sidebarCount}-${theme.bodySize}`}
      maxHeightForPage={() => A4_HEIGHT - 72}
      renderBlock={(block) => <MainBlock block={block} theme={theme} />}
      renderPage={({ pageBlocks, pageIndex, pageCount }) => (
        <article className="biodata-page" data-template="columns" style={{ ...pageBox(theme), display: 'flex', flexDirection: theme.photoPosition === 'right' ? 'row-reverse' : 'row' }}>
          <aside
            style={{
              width: 268,
              flex: 'none',
              background: theme.primaryColor,
              color: theme.backgroundColor,
              padding: '24px 18px 20px',
              boxSizing: 'border-box',
            }}
          >
            {showPhoto && view.photo ? (
              <div style={{ display: 'flex', justifyContent: photoFlexJustify(theme.photoPosition) }}>
                <Portrait theme={theme} src={view.photo} width={frame.width} height={frame.height} radius={4} border={`3px solid ${theme.secondaryColor}`} />
              </div>
            ) : null}
            <Tx
              as="h1"
              text={name}
              font={theme.headingFont}
              style={{ display: 'block', fontSize: pageIndex === 0 ? 28 : 20, lineHeight: 1.15, marginTop: 12, color: theme.backgroundColor, opacity: view.name ? 1 : 0.7 }}
            />
            {view.tagline ? (
              <Tx text={view.tagline} font={theme.fontFamily} style={{ display: 'block', marginTop: 8, fontSize: 12, color: theme.secondaryColor }} />
            ) : null}
            {pageIndex === 0 ? (
              <div style={{ marginTop: 18 }}>
                <SideList blocks={fittedSidebar} theme={theme} />
              </div>
            ) : (
              <Tx text={translate(language, 'doc.title')} font={theme.fontFamily} style={{ display: 'block', marginTop: 16, fontSize: 12, letterSpacing: '0.08em' }} />
            )}
          </aside>
          <div style={{ flex: 1, padding: '28px 24px 40px', background: theme.backgroundColor, color: theme.textColor, minWidth: 0 }}>
            {pageBlocks.length ? (
              stackBlocks(pageBlocks, gap, (block) => <MainBlock block={block} theme={theme} />)
            ) : (
              <Tx text={translate(language, 'preview.empty')} font={theme.fontFamily} style={{ fontSize: 13, opacity: 0.6 }} />
            )}
          </div>
          <PageMark pageIndex={pageIndex} pageCount={pageCount} language={language} color={theme.primaryColor} />
        </article>
      )}
    />
    </>
  );
}
