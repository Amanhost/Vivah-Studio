import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties } from 'react';
import type { ViewBlock } from '@/view/buildViewModel';
import { packSections } from '@/utils/pagination';
import { A4_HEIGHT, A4_WIDTH } from '@/constants/a4';
import type { ThemeSettings } from '@/types/theme';
import { BiodataProfilePhoto } from '@/components/photo/BiodataProfilePhoto';
import { fontFor } from '@/utils/theme';
import { fill, translate } from '@/i18n';
import type { Language } from '@/types/language';

export function FieldRow({
  label,
  value,
  labelFont,
  valueFont,
  labelSize,
  valueSize,
  labelColor,
  valueColor,
  labelWidth = 170,
  gap = 12,
  labelStyle,
  valueStyle,
  borderBottom,
}: {
  label: string;
  value: string;
  labelFont: string;
  valueFont: string;
  labelSize: number;
  valueSize: number;
  labelColor?: string;
  valueColor?: string;
  labelWidth?: number;
  gap?: number;
  labelStyle?: CSSProperties;
  valueStyle?: CSSProperties;
  borderBottom?: string;
}) {
  return (
    <div
      className="biodata-field"
      style={{
        display: 'grid',
        gridTemplateColumns: `minmax(0, ${labelWidth}px) minmax(0, 1fr)`,
        columnGap: gap,
        alignItems: 'start',
        marginBottom: 4,
        borderBottom,
        padding: borderBottom ? '4px 0' : undefined,
      }}
    >
      <Tx text={label} font={labelFont} style={{ fontSize: labelSize, color: labelColor, ...labelStyle }} />
      <Tx text={value} font={valueFont} style={{ fontSize: valueSize, color: valueColor, minWidth: 0, ...valueStyle }} />
    </div>
  );
}

export function Tx({
  text,
  font,
  style,
  as = 'span',
}: {
  text: string;
  font: string;
  style?: CSSProperties;
  as?: 'span' | 'p' | 'h1' | 'h2' | 'div';
}) {
  const Comp = as;
  return (
    <Comp style={{ margin: 0, overflowWrap: 'anywhere', fontFamily: fontFor(text, font), ...style }}>{text}</Comp>
  );
}

export function pageBox(theme: ThemeSettings, extra?: CSSProperties): CSSProperties {
  return {
    width: A4_WIDTH,
    height: A4_HEIGHT,
    background: theme.backgroundColor,
    color: theme.textColor,
    position: 'relative',
    overflow: 'hidden',
    boxSizing: 'border-box',
    ...extra,
  };
}

export function Portrait({
  src,
  width,
  height,
  radius,
  border,
  theme,
}: {
  src: string;
  width: number;
  height: number;
  radius: number | string;
  border?: string;
  theme?: ThemeSettings;
}) {
  return (
    <BiodataProfilePhoto
      src={src}
      width={width}
      height={height}
      theme={theme}
      fallbackRadius={radius}
      fallbackBorder={border}
    />
  );
}

export function Rule({
  color,
  style,
  width = '100%',
}: {
  color: string;
  style: ThemeSettings['dividerStyle'];
  width?: number | string;
}) {
  if (style === 'none') return null;
  if (style === 'dots') {
    return <div style={{ borderTop: `1.5px dotted ${color}`, width, margin: '6px auto 8px' }} />;
  }
  if (style === 'double') {
    return <div style={{ borderTop: `3px double ${color}`, width, margin: '6px auto 8px' }} />;
  }
  return <div style={{ height: 1, background: color, width, margin: '6px auto 8px', opacity: 0.75 }} />;
}

function samePages(a: number[][] | null, b: number[][]): boolean {
  if (!a || a.length !== b.length) return false;
  return a.every((page, index) => page.length === b[index].length && page.every((value, inner) => value === b[index][inner]));
}

export function TemplateShell({
  blocks,
  measureWidth,
  gap,
  budgetKey,
  maxHeightForPage,
  renderBlock,
  renderPage,
}: {
  blocks: ViewBlock[];
  measureWidth: number;
  gap: number;
  budgetKey: string;
  maxHeightForPage: (pageIndex: number) => number;
  renderBlock: (block: ViewBlock, width: number) => ReactNode;
  renderPage: (info: { pageBlocks: ViewBlock[]; pageIndex: number; pageCount: number }) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [packed, setPacked] = useState<number[][] | null>(null);
  const signature = JSON.stringify(
    blocks.map((block) => [block.key, block.title, block.text, ...block.rows.map((row) => `${row.label}:${row.value}`)]),
  );

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const heights = Array.from(root.children).map((child) =>
      Math.ceil((child as HTMLElement).getBoundingClientRect().height),
    );
    const next = packSections(heights, gap, (page) => Math.max(160, maxHeightForPage(page) - 8));
    setPacked((current) => (samePages(current, next) ? current : next));
  }, [signature, budgetKey, gap, measureWidth, maxHeightForPage]);

  const pages = packed ?? [blocks.map((_, index) => index)];

  return (
    <div className="biodata-print-root">
      {typeof document !== 'undefined'
        ? createPortal(
            <div className="measure-host" aria-hidden style={{ position: 'fixed', left: 0, top: 0, width: 0, height: 0, overflow: 'hidden' }}>
              <div ref={ref} style={{ width: measureWidth }}>
                {blocks.map((block) => (
                  <div key={block.key}>{renderBlock(block, measureWidth)}</div>
                ))}
              </div>
            </div>,
            document.body,
          )
        : null}
      {pages.map((indexes, pageIndex) => (
        <div key={`${budgetKey}-${pageIndex}`}>
          {renderPage({
            pageBlocks: indexes.map((index) => blocks[index]).filter((block): block is ViewBlock => Boolean(block)),
            pageIndex,
            pageCount: pages.length,
          })}
        </div>
      ))}
    </div>
  );
}

export function PageMark({
  pageIndex,
  pageCount,
  language,
  color,
}: {
  pageIndex: number;
  pageCount: number;
  language: Language;
  color: string;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        right: 28,
        bottom: 14,
        fontSize: 10,
        letterSpacing: '0.08em',
        color,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {fill(translate(language, 'doc.pageOf'), { page: pageIndex + 1, total: pageCount })}
    </div>
  );
}

export function stackBlocks(blocks: ViewBlock[], gap: number, render: (block: ViewBlock) => ReactNode) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      {blocks.map((block) => (
        <div key={block.key}>{render(block)}</div>
      ))}
    </div>
  );
}

export { A4_HEIGHT, A4_WIDTH };
