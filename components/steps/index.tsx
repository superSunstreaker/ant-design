import * as React from 'react';
import CheckOutlined from '@ant-design/icons/CheckOutlined';
import CloseOutlined from '@ant-design/icons/CloseOutlined';
import type { StepsProps as RcStepsProps } from '@rc-component/steps';
import RcSteps from '@rc-component/steps';
import { clsx } from 'clsx';

import { useMergeSemantic } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isFunction } from '../_util/is';
import type { GetProp } from '../_util/type';
import { devUseWarning } from '../_util/warning';
import Wave from '../_util/wave';
import { TARGET_CLS } from '../_util/wave/interface';
import { useComponentConfig } from '../config-provider/context';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import useBreakpoint from '../grid/hooks/useBreakpoint';
import { genCssVar } from '../theme/util/genStyleUtils';
import Tooltip from '../tooltip';
import { InternalContext } from './context';
import PanelArrow from './PanelArrow';
import ProgressIcon from './ProgressIcon';
import useStyle from './style';
import useDisplaySteps from './useDisplaySteps';

type RcIconRenderTypeInfo = Parameters<NonNullable<RcStepsProps['iconRender']>>[1];

export type IconRenderType = (
  oriNode: React.ReactNode,
  info: Pick<RcIconRenderTypeInfo, 'index' | 'active' | 'item' | 'components'>,
) => React.ReactNode;

export type StepsSemanticType = {
  classNames?: {
    root?: string;
    item?: string;
    itemWrapper?: string;
    itemIcon?: string;
    itemSection?: string;
    itemHeader?: string;
    itemTitle?: string;
    itemSubtitle?: string;
    itemContent?: string;
    itemRail?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    item?: React.CSSProperties;
    itemWrapper?: React.CSSProperties;
    itemIcon?: React.CSSProperties;
    itemSection?: React.CSSProperties;
    itemHeader?: React.CSSProperties;
    itemTitle?: React.CSSProperties;
    itemSubtitle?: React.CSSProperties;
    itemContent?: React.CSSProperties;
    itemRail?: React.CSSProperties;
  };
};

export type StepsSemanticAllType = GenerateSemantic<StepsSemanticType, StepsProps>;

interface StepItem {
  key?: React.Key;
  className?: string;
  style?: React.CSSProperties;
  classNames?: GetProp<RcStepsProps, 'items'>[number]['classNames'];
  styles?: GetProp<RcStepsProps, 'items'>[number]['styles'];

  /** @deprecated Please use `content` instead */
  description?: React.ReactNode;
  content?: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLElement>;
  status?: 'wait' | 'process' | 'finish' | 'error';
  disabled?: boolean;
  title?: React.ReactNode;
  subTitle?: React.ReactNode;
}

export type ProgressDotRender = (
  iconDot: React.ReactNode,
  info: {
    index: number;
    status: NonNullable<RcStepsProps['status']>;
    title: React.ReactNode;
    /** @deprecated Please use `content` instead. */
    description: React.ReactNode;
    content: React.ReactNode;
  },
) => React.ReactNode;

/**
 * @summary Steps 步骤条 - 引导用户按照流程完成任务的导航条
 * @attr {number} current - 指定当前步骤，从 0 开始记数，默认 0
 * @attr {number} initial - 起始序号，从 0 开始记数，默认 0
 * @attr {StepItem[]} items - 配置步骤项内容，默认 []
 * @attr {number} percent - 当前 process 步骤显示的进度条进度
 * @attr {'wait' | 'process' | 'finish' | 'error'} status - 指定当前步骤的状态，默认 process
 * @attr {'default' | 'navigation' | 'inline' | 'panel' | 'dot'} type - 步骤条类型，默认 default
 * @attr {'horizontal' | 'vertical'} orientation - 指定步骤条方向，默认 horizontal
 * @attr {'horizontal' | 'vertical'} direction - 指定步骤条方向，已废弃，请使用 orientation
 * @attr {'horizontal' | 'vertical'} titlePlacement - 指定标签放置位置，默认 horizontal
 * @attr {'horizontal' | 'vertical'} labelPlacement - 指定标签放置位置，已废弃，请使用 titlePlacement
 * @attr {boolean | ProgressDotRender} progressDot - 点状步骤条，已废弃，请使用 type="dot"
 * @attr {boolean} responsive - 屏幕宽度小于 532px 时自动变为垂直模式，默认 true
 * @attr {boolean} ellipsis - 是否省略
 * @attr {number} maxCount - 最大可见步骤项数量（>= 3）
 * @attr {number} offset - 设置偏移，仅在 type 为 inline 时生效
 * @attr {IconRenderType} iconRender - 自定义渲染图标
 * @attr {'filled' | 'outlined'} variant - 设置样式变体，默认 filled
 * @attr {Exclude<SizeType, 'large'> | 'default'} size - 指定大小，可选值为 middle / small，默认 middle
 * @attr {string} className - 自定义类名
 * @attr {string} rootClassName - 根节点自定义类名
 * @attr {object} classNames - 语义化 className 配置，支持对象或函数
 * @attr {object} styles - 语义化 style 配置，支持对象或函数
 * @event {(current: number) => void} onChange - 点击切换步骤时触发
 */
export interface BaseStepsProps {
  // Style
  className?: string;
  rootClassName?: string;
  classNames?: StepsSemanticAllType['classNamesAndFn'];
  styles?: StepsSemanticAllType['stylesAndFn'];
  variant?: 'filled' | 'outlined';
  /**
   * Note: `default` is deprecated and will be removed in v7, please use `medium` instead.
   */
  size?: Exclude<SizeType, 'large'> | 'default';
  // Layout
  type?: 'default' | 'navigation' | 'inline' | 'panel' | 'dot';
  /** @deprecated Please use `orientation` instead. */
  direction?: 'horizontal' | 'vertical';
  orientation?: 'horizontal' | 'vertical';
  /** @deprecated Please use `titlePlacement` instead. */
  labelPlacement?: 'horizontal' | 'vertical';
  titlePlacement?: 'horizontal' | 'vertical';
  /** @deprecated Please use `type` and `iconRender` instead. */
  progressDot?: boolean | ProgressDotRender;
  responsive?: boolean;
  ellipsis?: boolean;
  /**
   * Maximum number of step items to display (`>= 3`).
   * Hidden step ranges are collapsed into disabled ellipsis steps.
   */
  maxCount?: number;
  /**
   * Set offset cell, only work when `type` is `inline`.
   */
  offset?: number;

  // Data
  current?: number;
  initial?: number;
  items?: StepItem[];
  percent?: number;
  status?: 'wait' | 'process' | 'finish' | 'error';

  // Render
  iconRender?: IconRenderType;

  // Events
  onChange?: (current: number) => void;
}

export interface StepsProps extends BaseStepsProps {
  prefixCls?: string;
  style?: React.CSSProperties;
}

const waveEffectClassNames: StepsProps['classNames'] = {
  itemIcon: TARGET_CLS,
};

const Steps = (props: StepsProps) => {
  const {
    // Style
    size,
    className,
    rootClassName,
    style,
    variant = 'filled',
    type,
    classNames,
    styles,

    // Layout
    direction,
    orientation,
    responsive = true,
    progressDot,
    labelPlacement,
    titlePlacement,
    ellipsis,
    maxCount,
    offset = 0,

    // Data
    items,
    percent,
    current = 0,
    initial = 0,
    onChange,

    // Render
    iconRender,

    // MISC
    ...restProps
  } = props;

  const internalContent = React.useContext(InternalContext);

  const contextContent = useComponentConfig('steps');

  const {
    getPrefixCls,
    direction: rtlDirection,
    className: contextClassName,
    style: contextStyle,
  } = contextContent;

  let contextClassNames: StepsProps['classNames'];
  let contextStyles: StepsProps['styles'];
  let components: RcStepsProps['components'] = {};

  if (internalContent) {
    components = { root: internalContent.rootComponent, item: internalContent.itemComponent };
  } else {
    ({ classNames: contextClassNames, styles: contextStyles } = contextContent);
  }

  const rootPrefixCls = getPrefixCls();
  const prefixCls = getPrefixCls('steps', props.prefixCls);
  const itemIconCls = `${prefixCls}-item-icon`;

  const [hashId, cssVarCls] = useStyle(prefixCls);

  const [varName] = genCssVar(rootPrefixCls, 'cmp-steps');

  // ============================= Size =============================

  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Steps');
    warning.deprecated(size !== 'default', 'size="default"', 'size="medium"');
  }

  const mergedSize = useSize(size);

  // ============================= Item =============================
  const mergedItems = React.useMemo(() => (items || []).filter(Boolean), [items]);

  // ============================ Layout ============================
  const { xs } = useBreakpoint(responsive);

  // Type
  const mergedType = React.useMemo(() => {
    if (type && type !== 'default') {
      return type;
    }

    if (progressDot) {
      return 'dot';
    }

    return type;
  }, [progressDot, type]);

  const isInline = mergedType === 'inline';
  const isDot = mergedType === 'dot' || mergedType === 'inline';

  // Progress Dot Render function
  const legacyProgressDotRender = React.useMemo(() => {
    return mergedType === 'dot' && isFunction(progressDot) ? progressDot : undefined;
  }, [mergedType, progressDot]);

  const mergedOrientation = React.useMemo<StepsProps['orientation']>(() => {
    const nextOrientation = orientation || direction;

    if (mergedType === 'panel') {
      return 'horizontal';
    }

    return (responsive && xs) || nextOrientation === 'vertical' ? 'vertical' : 'horizontal';
  }, [orientation, direction, mergedType, responsive, xs]);

  const mergedTitlePlacement = React.useMemo<StepsProps['titlePlacement']>(() => {
    if (isDot || mergedOrientation === 'vertical') {
      return mergedOrientation === 'vertical' ? 'horizontal' : 'vertical';
    }
    if (type === 'navigation') {
      return 'horizontal';
    }

    return titlePlacement || labelPlacement || 'horizontal';
  }, [isDot, labelPlacement, mergedOrientation, titlePlacement, type]);

  // ========================== Percentage ==========================
  const mergedPercent = isInline ? undefined : percent;

  const { canApplyMaxCount, displaySteps, mappedDisplayCurrent, displayItems } = useDisplaySteps(
    mergedItems,
    current,
    initial,
    maxCount,
    prefixCls,
  );

  // =========== Merged Props for Semantic ===========
  const mergedProps: StepsProps = {
    ...props,
    variant,
    size: mergedSize,
    type: mergedType,
    orientation: mergedOrientation,
    titlePlacement: mergedTitlePlacement,
    current,
    initial,
    percent: mergedPercent,
    responsive,
    offset,
    ellipsis,
    maxCount,
  };

  // ============================ Styles ============================
  const [mergedClassNames, mergedStyles] = useMergeSemantic(
    [waveEffectClassNames, contextClassNames, classNames],
    [contextStyles, styles],
    {
      props: mergedProps,
    },
  );

  // ============================= Icon =============================
  const internalIconRender: RcStepsProps['iconRender'] = (_, info) => {
    const {
      item,
      index,
      active,
      components: { Icon: StepIcon },
    } = info;
    const originIndex = displaySteps[index]?.originIndex;
    const mappedIndex =
      originIndex !== undefined && originIndex >= 0 ? initial + originIndex : index;

    const { status, icon } = item;

    let iconContent: React.ReactNode = null;

    if (isDot || icon) {
      iconContent = icon;
    } else {
      switch (status) {
        case 'finish':
          iconContent = <CheckOutlined className={`${itemIconCls}-finish`} />;
          break;
        case 'error':
          iconContent = <CloseOutlined className={`${itemIconCls}-error`} />;
          break;
        default: {
          let numNode = <span className={`${itemIconCls}-number`}>{mappedIndex + 1}</span>;

          if (status === 'process' && mergedPercent !== undefined) {
            numNode = (
              <ProgressIcon
                prefixCls={prefixCls}
                rootPrefixCls={rootPrefixCls}
                percent={mergedPercent}
              >
                {numNode}
              </ProgressIcon>
            );
          }

          iconContent = numNode;
        }
      }
    }

    let iconNode: React.ReactNode = <StepIcon>{iconContent}</StepIcon>;

    // Custom Render Props
    if (iconRender) {
      iconNode = iconRender(iconNode, {
        index: mappedIndex,
        active,
        item,
        components: { Icon: StepIcon },
      });
    } else if (isFunction(legacyProgressDotRender)) {
      iconNode = legacyProgressDotRender(iconNode, {
        index: mappedIndex,
        ...(item as Required<typeof item>),
      });
    }

    return iconNode;
  };

  // ============================ Custom ============================
  const itemRender: RcStepsProps['itemRender'] = (itemNode, itemInfo) => {
    let content = itemNode;

    if (isInline && itemInfo.item.content) {
      content = (
        <Tooltip destroyOnHidden title={itemInfo.item.content}>
          {itemNode}
        </Tooltip>
      );
    }

    return (
      <Wave
        component="Steps"
        disabled={itemInfo.item.disabled || !onChange}
        colorSource={variant === 'filled' ? 'color' : null}
      >
        {content}
      </Wave>
    );
  };

  const itemWrapperRender: RcStepsProps['itemWrapperRender'] =
    mergedType === 'panel'
      ? (itemNode) => {
          return (
            <>
              {itemNode}
              <PanelArrow prefixCls={prefixCls} />
            </>
          );
        }
      : undefined;

  // ============================ Styles ============================
  const mergedStyle: React.CSSProperties = {
    [varName('items-offset')]: `${offset}`,
    ...contextStyle,
    ...style,
  };

  const stepsClassName = clsx(
    contextClassName,
    `${prefixCls}-${variant}`,
    {
      [`${prefixCls}-${mergedType}`]: mergedType !== 'dot' ? mergedType : false,
      [`${prefixCls}-rtl`]: rtlDirection === 'rtl',
      [`${prefixCls}-dot`]: isDot,
      [`${prefixCls}-ellipsis`]: ellipsis,
      [`${prefixCls}-max-count`]: canApplyMaxCount,
      [`${prefixCls}-with-progress`]: mergedPercent !== undefined,
      [`${prefixCls}-small`]: mergedSize === 'small',
    },
    className,
    rootClassName,
    hashId,
    cssVarCls,
  );

  // =========================== Warning ============================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Steps');

    warning.deprecated(!labelPlacement, 'labelPlacement', 'titlePlacement');
    warning.deprecated(!progressDot, 'progressDot', 'type="dot"');
    warning.deprecated(!direction, 'direction', 'orientation');
    warning.deprecated(
      mergedItems.every((item) => !item.description),
      'items.description',
      'items.content',
    );
    warning(
      maxCount === undefined || maxCount >= 3,
      'usage',
      '`maxCount` should be greater than or equal to 3.',
    );
  }

  const onDisplayChange = (displayCurrent: number) => {
    const target = displaySteps[displayCurrent];
    if (onChange && target && target.originIndex >= 0) {
      onChange(initial + target.originIndex);
    }
  };

  // ============================ Render ============================
  return (
    <RcSteps
      {...restProps}
      // Style
      prefixCls={prefixCls}
      className={stepsClassName}
      style={mergedStyle}
      classNames={mergedClassNames}
      styles={mergedStyles}
      // Layout
      orientation={mergedOrientation}
      titlePlacement={mergedTitlePlacement}
      components={components}
      // Data
      initial={0}
      current={mappedDisplayCurrent}
      items={displayItems}
      onChange={onChange ? onDisplayChange : undefined}
      // Render
      iconRender={internalIconRender}
      itemRender={itemRender}
      itemWrapperRender={itemWrapperRender}
    />
  );
};

if (process.env.NODE_ENV !== 'production') {
  Steps.displayName = 'Steps';
}

export default Steps;
