import * as React from 'react';
import { clsx } from 'clsx';

import { isNumber, isPlainObject, isString } from '../_util/is';
import type { Breakpoint, ScreenMap } from '../_util/responsiveObserver';
import { responsiveArray } from '../_util/responsiveObserver';
import { ConfigContext } from '../config-provider';
import useBreakpoint from './hooks/useBreakpoint';
import useGutter from './hooks/useGutter';
import RowContext from './RowContext';
import type { RowContextState } from './RowContext';
import { useRowStyle } from './style';

const _RowAligns = ['top', 'middle', 'bottom', 'stretch'] as const;
const _RowJustify = [
  'start',
  'end',
  'center',
  'space-around',
  'space-between',
  'space-evenly',
] as const;

type ResponsiveLike<T> = {
  [key in Breakpoint]?: T;
};

export type Gutter = number | string | undefined | Partial<Record<Breakpoint, number>>;

type ResponsiveAligns = ResponsiveLike<(typeof _RowAligns)[number]>;

type ResponsiveJustify = ResponsiveLike<(typeof _RowJustify)[number]>;

/**
 * @summary Row 栅格行 - 24 栅格系统中的行容器，用于在水平方向建立一组列
 * @attr {Gutter | [Gutter, Gutter]} gutter - 栅格间隔，可写成数字、字符串或响应式对象，也可用数组形式同时设置 [水平间距, 垂直间距]，默认 0
 * @attr {(typeof _RowAligns)[number] | ResponsiveAligns} align - 垂直对齐方式，可选值为 top / middle / bottom / stretch，默认 top
 * @attr {(typeof _RowJustify)[number] | ResponsiveJustify} justify - 水平排列方式，可选值为 start / end / center / space-around / space-between / space-evenly，默认 start
 * @attr {string} prefixCls - 设置样式的 className 前缀
 * @attr {boolean} wrap - 是否自动换行，默认 true
 * @attr {React.HTMLAttributes<HTMLDivElement>} className - 自定义容器类名
 * @attr {React.CSSProperties} style - 自定义容器样式
 */
export interface RowProps extends React.HTMLAttributes<HTMLDivElement> {
  gutter?: Gutter | [Gutter, Gutter];
  align?: (typeof _RowAligns)[number] | ResponsiveAligns;
  justify?: (typeof _RowJustify)[number] | ResponsiveJustify;
  prefixCls?: string;
  wrap?: boolean;
}

const useMergedPropByScreen = (
  oriProp: RowProps['align'] | RowProps['justify'],
  screen: ScreenMap | null,
) => {
  const [prop, setProp] = React.useState(() => (isString(oriProp) ? oriProp : ''));

  const calcMergedAlignOrJustify = () => {
    if (isString(oriProp)) {
      setProp(oriProp);
    }
    if (!isPlainObject(oriProp)) {
      return;
    }
    for (let i = 0; i < responsiveArray.length; i++) {
      const breakpoint: Breakpoint = responsiveArray[i];
      // if do not match, do nothing
      if (!screen || !screen[breakpoint]) {
        continue;
      }
      const curVal = oriProp[breakpoint];
      if (curVal !== undefined) {
        setProp(curVal);
        return;
      }
    }
  };

  React.useEffect(() => {
    calcMergedAlignOrJustify();
  }, [JSON.stringify(oriProp), screen]);

  return prop;
};

const Row = React.forwardRef<HTMLDivElement, RowProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    justify,
    align,
    className,
    style,
    children,
    gutter = 0,
    wrap,
    ...others
  } = props;

  const { getPrefixCls, direction } = React.useContext(ConfigContext);

  const screens = useBreakpoint(true, null);

  const mergedAlign = useMergedPropByScreen(align, screens);
  const mergedJustify = useMergedPropByScreen(justify, screens);

  const prefixCls = getPrefixCls('row', customizePrefixCls);

  const [hashId, cssVarCls] = useRowStyle(prefixCls);

  const gutters = useGutter(gutter, screens);
  const classes = clsx(
    prefixCls,
    {
      [`${prefixCls}-no-wrap`]: wrap === false,
      [`${prefixCls}-${mergedJustify}`]: mergedJustify,
      [`${prefixCls}-${mergedAlign}`]: mergedAlign,
      [`${prefixCls}-rtl`]: direction === 'rtl',
    },
    className,
    hashId,
    cssVarCls,
  );

  // Add gutter related style
  const rowStyle: React.CSSProperties = {};

  if (gutters?.[0]) {
    const horizontalGutter = isNumber(gutters[0])
      ? `${gutters[0] / -2}px`
      : `calc(${gutters[0]} / -2)`;
    rowStyle.marginInline = horizontalGutter;
  }

  // "gutters" is a new array in each rendering phase, it'll make 'React.useMemo' effectless.
  // So we deconstruct "gutters" variable here.
  const [gutterH, gutterV] = gutters;

  rowStyle.rowGap = gutterV;

  const rowContext = React.useMemo<RowContextState>(
    () => ({ gutter: [gutterH, gutterV] as [number, number], wrap }),
    [gutterH, gutterV, wrap],
  );

  return (
    <RowContext.Provider value={rowContext}>
      <div {...others} className={classes} style={{ ...rowStyle, ...style }} ref={ref}>
        {children}
      </div>
    </RowContext.Provider>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Row.displayName = 'Row';
}

export default Row;
