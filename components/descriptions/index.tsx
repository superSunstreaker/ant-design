/* eslint-disable react/no-array-index-key */
import * as React from 'react';
import { clsx } from 'clsx';

import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isNumber } from '../_util/is';
import type { Breakpoint } from '../_util/responsiveObserver';
import { matchScreen } from '../_util/responsiveObserver';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import useBreakpoint from '../grid/hooks/useBreakpoint';
import DEFAULT_COLUMN_MAP from './constant';
import DescriptionsContext from './DescriptionsContext';
import type { DescriptionsContextProps } from './DescriptionsContext';
import useItems from './hooks/useItems';
import useRow from './hooks/useRow';
import type { DescriptionsItemProps } from './Item';
import DescriptionsItem from './Item';
import Row from './Row';
import useStyle from './style';

interface CompoundedComponent {
  Item: typeof DescriptionsItem;
}

export interface InternalDescriptionsItemType extends Omit<DescriptionsItemProps, 'span'> {
  key?: React.Key;
  filled?: boolean;
  span?: number;
}

export interface DescriptionsItemType extends Omit<DescriptionsItemProps, 'prefixCls'> {
  key?: React.Key;
}

export type DescriptionsSemanticType = {
  classNames?: {
    root?: string;
    header?: string;
    title?: string;
    extra?: string;
    label?: string;
    content?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    header?: React.CSSProperties;
    title?: React.CSSProperties;
    extra?: React.CSSProperties;
    label?: React.CSSProperties;
    content?: React.CSSProperties;
  };
};

export type DescriptionsSemanticAllType = GenerateSemantic<
  DescriptionsSemanticType,
  DescriptionsProps
>;

/**
 * @summary Descriptions 描述列表 - 展示多个只读字段的组合，常见于详情页的信息展示
 * @attr {string} prefixCls - 设置样式的伪类前缀
 * @attr {string} rootClassName - 根节点类名
 * @attr {boolean} bordered - 是否展示边框，默认 false
 * @attr {SizeType | 'default'} size - 设置列表的大小，可选值为 large / medium / small / default
 * @attr {React.ReactNode} children - 已废弃，请使用 items 替代
 * @attr {React.ReactNode} title - 描述列表的标题，显示在最顶部
 * @attr {React.ReactNode} extra - 描述列表的操作区域，显示在右上方
 * @attr {number | Partial<Record<Breakpoint, number>>} column - 一行的 DescriptionItems 数量，支持响应式对象写法，默认 3
 * @attr {'horizontal' | 'vertical'} layout - 描述布局，默认 horizontal
 * @attr {boolean} colon - 是否显示 label 后面的冒号，默认 true
 * @attr {React.CSSProperties} labelStyle - 已废弃，请使用 styles.label 替换
 * @attr {React.CSSProperties} contentStyle - 已废弃，请使用 styles.content 替换
 * @attr {DescriptionsSemanticAllType['classNamesAndFn']} classNames - 自定义各语义化结构的 class
 * @attr {DescriptionsSemanticAllType['stylesAndFn']} styles - 自定义各语义化结构的行内 style
 * @attr {DescriptionsItemType[]} items - 描述列表项内容
 */
export interface DescriptionsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  prefixCls?: string;
  rootClassName?: string;
  bordered?: boolean;
  /**
   * Note: `default` is deprecated and will be removed in v7, please use `medium` instead.
   */
  size?: SizeType | 'default';
  /**
   * @deprecated use `items` instead
   */
  children?: React.ReactNode;
  title?: React.ReactNode;
  extra?: React.ReactNode;
  column?: number | Partial<Record<Breakpoint, number>>;
  layout?: 'horizontal' | 'vertical';
  colon?: boolean;
  /**
   * @deprecated use `styles.label` instead
   */
  labelStyle?: React.CSSProperties;
  /**
   * @deprecated use `styles.content` instead
   */
  contentStyle?: React.CSSProperties;
  classNames?: DescriptionsSemanticAllType['classNamesAndFn'];
  styles?: DescriptionsSemanticAllType['stylesAndFn'];
  items?: DescriptionsItemType[];
}

const Descriptions: React.FC<DescriptionsProps> & CompoundedComponent = (props) => {
  const {
    prefixCls: customizePrefixCls,
    title,
    extra,
    column,
    colon = true,
    bordered,
    layout,
    children,
    className,
    rootClassName,
    style,
    size: customizeSize,
    labelStyle,
    contentStyle,
    styles,
    items,
    classNames,
    ...restProps
  } = props;
  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('descriptions');
  const prefixCls = getPrefixCls('descriptions', customizePrefixCls);
  const screens = useBreakpoint();

  // ============================== Warn ==============================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Descriptions');

    warning.deprecated(customizeSize !== 'default', 'size="default"', 'size="large"');

    [
      ['labelStyle', 'styles.label'],
      ['contentStyle', 'styles.content'],
    ].forEach(([deprecatedName, newName]) => {
      warning.deprecated(!(deprecatedName in props), deprecatedName, newName);
    });
  }
  // Column count
  // Mobile-first cascade: try the user-supplied map first (scanning large→small
  // over cumulative min-width screens, so a lower breakpoint like `md` is still
  // "active" on an `lg` viewport).  Only fall back to DEFAULT_COLUMN_MAP when
  // no user-supplied breakpoint is active at all.
  const mergedColumn = React.useMemo(() => {
    if (isNumber(column)) {
      return column;
    }

    return matchScreen(screens, column) ?? matchScreen(screens, DEFAULT_COLUMN_MAP) ?? 3;
  }, [screens, column]);

  // Items with responsive
  const mergedItems = useItems(screens, items, children);

  const mergedSize = useSize(customizeSize);
  const rows = useRow(mergedColumn, mergedItems);

  const [hashId, cssVarCls] = useStyle(prefixCls);

  // =========== Merged Props for Semantic ==========
  const mergedProps: DescriptionsProps = {
    ...props,
    column: mergedColumn,
    items: mergedItems,
    size: mergedSize,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    DescriptionsSemanticAllType['classNames'],
    DescriptionsSemanticAllType['styles'],
    DescriptionsProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  // ======================== Render ========================
  const memoizedValue = React.useMemo<DescriptionsContextProps>(
    () => ({
      labelStyle,
      contentStyle,
      styles: {
        label: mergedStyles.label,
        content: mergedStyles.content,
      },
      classNames: {
        label: mergedClassNames.label,
        content: mergedClassNames.content,
      },
    }),
    [
      labelStyle,
      contentStyle,
      mergedStyles.label,
      mergedStyles.content,
      mergedClassNames.label,
      mergedClassNames.content,
    ],
  );

  return (
    <DescriptionsContext.Provider value={memoizedValue}>
      <div
        className={clsx(
          prefixCls,
          contextClassName,
          mergedClassNames.root,
          {
            [`${prefixCls}-medium`]: mergedSize === 'medium' || mergedSize === 'middle',
            [`${prefixCls}-small`]: mergedSize === 'small',
            [`${prefixCls}-bordered`]: !!bordered,
            [`${prefixCls}-rtl`]: direction === 'rtl',
          },
          className,
          rootClassName,
          hashId,
          cssVarCls,
        )}
        style={mergedStyles.root}
        {...restProps}
      >
        {(title || extra) && (
          <div
            className={clsx(`${prefixCls}-header`, mergedClassNames.header)}
            style={mergedStyles.header}
          >
            {title && (
              <div
                className={clsx(`${prefixCls}-title`, mergedClassNames.title)}
                style={mergedStyles.title}
              >
                {title}
              </div>
            )}
            {extra && (
              <div
                className={clsx(`${prefixCls}-extra`, mergedClassNames.extra)}
                style={mergedStyles.extra}
              >
                {extra}
              </div>
            )}
          </div>
        )}
        <div className={`${prefixCls}-view`}>
          <table>
            <tbody>
              {rows.map((row, index) => (
                <Row
                  key={index}
                  index={index}
                  colon={colon}
                  prefixCls={prefixCls}
                  vertical={layout === 'vertical'}
                  bordered={bordered}
                  row={row}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DescriptionsContext.Provider>
  );
};

if (process.env.NODE_ENV !== 'production') {
  Descriptions.displayName = 'Descriptions';
}

export type { DescriptionsContextProps };
export { DescriptionsContext };

Descriptions.Item = DescriptionsItem;

export default Descriptions;
