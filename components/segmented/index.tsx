import * as React from 'react';
import type {
  SegmentedLabeledOption as RcSegmentedLabeledOption,
  SegmentedProps as RCSegmentedProps,
  SegmentedValue as RcSegmentedValue,
  SegmentedRawOption,
} from '@rc-component/segmented';
import RcSegmented from '@rc-component/segmented';
import { useId } from '@rc-component/util';
import { clsx } from 'clsx';

import { useOrientation } from '../_util/hooks';
import type { Orientation } from '../_util/hooks';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isPlainObject } from '../_util/is';
import { useComponentConfig } from '../config-provider/context';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import Tooltip from '../tooltip';
import type { TooltipProps } from '../tooltip';
import useStyle from './style';

export type { SegmentedValue } from '@rc-component/segmented';

export type SegmentedSemanticType = {
  classNames?: {
    root?: string;
    icon?: string;
    label?: string;
    item?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    icon?: React.CSSProperties;
    label?: React.CSSProperties;
    item?: React.CSSProperties;
  };
};

export type SegmentedSemanticAllType = GenerateSemantic<SegmentedSemanticType, SegmentedProps>;

interface SegmentedLabeledOptionWithoutIcon<ValueType = RcSegmentedValue>
  extends RcSegmentedLabeledOption<ValueType> {
  label: RcSegmentedLabeledOption['label'];
  tooltip?: string | Omit<TooltipProps, 'children'>;
}

interface SegmentedLabeledOptionWithIcon<ValueType = RcSegmentedValue>
  extends Omit<RcSegmentedLabeledOption<ValueType>, 'label'> {
  label?: RcSegmentedLabeledOption['label'];
  /** Set icon for Segmented item */
  icon: React.ReactNode;
  tooltip?: string | Omit<TooltipProps, 'children'>;
}

function isSegmentedLabeledOptionWithIcon(
  option: SegmentedRawOption | SegmentedLabeledOptionWithIcon | SegmentedLabeledOptionWithoutIcon,
): option is SegmentedLabeledOptionWithIcon {
  return isPlainObject(option) && !!(option as SegmentedLabeledOptionWithIcon)?.icon;
}

export type SegmentedLabeledOption<ValueType = RcSegmentedValue> =
  | SegmentedLabeledOptionWithIcon<ValueType>
  | SegmentedLabeledOptionWithoutIcon<ValueType>;

export type SegmentedOptions<T = SegmentedRawOption> = (T | SegmentedLabeledOption<T>)[];

/**
 * @summary Segmented 分段控制器 - 用于展示多个选项并允许用户选择其中单个选项
 * @attr {SegmentedOptions} options - 数据化配置选项内容，默认 []
 * @attr {ValueType} value - 当前选中的值
 * @attr {ValueType} defaultValue - 默认选中的值，默认为 options 首项的值
 * @attr {boolean} block - 将宽度调整为父元素宽度的选项，默认 false
 * @attr {boolean} disabled - 是否禁用，默认 false
 * @attr {SizeType} size - 控件尺寸，可选值为 large / middle / small，默认 middle
 * @attr {'horizontal' | 'vertical'} orientation - 排列方向，默认 horizontal
 * @attr {boolean} vertical - 是否垂直排列，与 orientation 同时存在时以 orientation 优先，默认 false
 * @attr {'default' | 'round'} shape - 形状，可选值为 default / round，默认 default
 * @attr {string} name - 所有 input[type="radio"] 的 name 属性
 * @attr {string} prefixCls - 样式类名前缀
 * @attr {string} className - 自定义类名
 * @attr {string} rootClassName - 根节点自定义类名
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {object} classNames - 语义化 className 配置，支持对象或函数
 * @attr {object} styles - 语义化 style 配置，支持对象或函数
 * @event {(value: ValueType) => void} onChange - 选项变化时的回调函数
 */
export interface SegmentedProps<ValueType = RcSegmentedValue>
  extends Omit<
    RCSegmentedProps<ValueType>,
    'size' | 'options' | 'itemRender' | 'styles' | 'classNames'
  > {
  rootClassName?: string;
  options: SegmentedOptions<ValueType>;
  /** Option to fit width to its parent's width */
  block?: boolean;
  /** Option to control the display size */
  size?: SizeType;
  vertical?: boolean;
  orientation?: Orientation;
  classNames?: SegmentedSemanticAllType['classNamesAndFn'];
  styles?: SegmentedSemanticAllType['stylesAndFn'];
  shape?: 'default' | 'round';
}

const InternalSegmented = React.forwardRef<HTMLDivElement, SegmentedProps>((props, ref) => {
  const defaultName = useId();
  const {
    prefixCls: customizePrefixCls,
    className,
    rootClassName,
    block,
    options = [],
    size: customSize,
    style,
    vertical,
    orientation,
    shape = 'default',
    name = defaultName,
    styles,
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
  } = useComponentConfig('segmented');

  const mergedProps: SegmentedProps = {
    ...props,
    options,
    size: customSize,
    shape,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    SegmentedSemanticAllType['classNames'],
    SegmentedSemanticAllType['styles'],
    SegmentedProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  const prefixCls = getPrefixCls('segmented', customizePrefixCls);
  // Style
  const [hashId, cssVarCls] = useStyle(prefixCls);

  // ===================== Size =====================
  const mergedSize = useSize(customSize);

  // syntactic sugar to support `icon` for Segmented Item
  const extendedOptions = React.useMemo<RCSegmentedProps['options']>(
    () =>
      options.map((option) => {
        if (isSegmentedLabeledOptionWithIcon(option)) {
          const { icon, label, ...restOption } = option;
          return {
            ...restOption,
            label: (
              <>
                <span
                  className={clsx(`${prefixCls}-item-icon`, mergedClassNames.icon)}
                  style={mergedStyles.icon}
                >
                  {icon}
                </span>
                {label && <span>{label}</span>}
              </>
            ),
          };
        }
        return option;
      }),
    [options, prefixCls, mergedClassNames.icon, mergedStyles.icon],
  );

  const [, mergedVertical] = useOrientation(orientation, vertical);

  const cls = clsx(
    className,
    rootClassName,
    contextClassName,
    mergedClassNames.root,
    {
      [`${prefixCls}-block`]: block,
      [`${prefixCls}-sm`]: mergedSize === 'small',
      [`${prefixCls}-lg`]: mergedSize === 'large',
      [`${prefixCls}-vertical`]: mergedVertical,
      [`${prefixCls}-shape-${shape}`]: shape === 'round',
    },
    hashId,
    cssVarCls,
  );

  const itemRender = (node: React.ReactNode, { item }: { item: SegmentedLabeledOption }) => {
    if (!item.tooltip) {
      return node;
    }

    const tooltipProps = isPlainObject(item.tooltip) ? item.tooltip : { title: item.tooltip };

    return <Tooltip {...tooltipProps}>{node}</Tooltip>;
  };

  return (
    <RcSegmented
      {...restProps}
      name={name}
      className={cls}
      style={mergedStyles.root}
      classNames={mergedClassNames}
      styles={mergedStyles}
      itemRender={itemRender}
      options={extendedOptions}
      ref={ref}
      prefixCls={prefixCls}
      direction={direction}
      vertical={mergedVertical}
    />
  );
});

const Segmented = InternalSegmented as (<ValueType>(
  props: SegmentedProps<ValueType> & React.RefAttributes<HTMLDivElement>,
) => ReturnType<typeof InternalSegmented>) &
  Pick<React.FC, 'displayName'>;

if (process.env.NODE_ENV !== 'production') {
  Segmented.displayName = 'Segmented';
}

export default Segmented;
