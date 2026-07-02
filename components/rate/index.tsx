import * as React from 'react';
import StarFilled from '@ant-design/icons/StarFilled';
import RcRate from '@rc-component/rate';
import { clsx } from 'clsx';

import { isPlainObject } from '../_util/is';
import { useComponentConfig } from '../config-provider/context';
import DisabledContext from '../config-provider/DisabledContext';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import Tooltip from '../tooltip';
import type { TooltipProps } from '../tooltip';
import useStyle from './style';

type RateRef = React.ComponentRef<typeof RcRate>;
type RcRateProps = React.ComponentPropsWithoutRef<typeof RcRate>;
type RcCharacterRender = NonNullable<RcRateProps['characterRender']>;

/**
 * @summary Rate 评分 - 用于对事物进行评分操作
 * @attr {string} rootClassName - 根节点类名
 * @attr {(TooltipProps | string)[]} tooltips - 自定义每项的提示信息
 * @attr {SizeType} size - 星星尺寸，可选 small / medium / large，默认 medium
 * @attr {boolean} allowClear - 是否允许再次点击后清除，默认 true
 * @attr {boolean} allowHalf - 是否允许半选，默认 false
 * @attr {React.ReactNode | ((RateProps) => React.ReactNode)} character - 自定义字符，默认 StarFilled
 * @attr {number} count - star 总数，默认 5
 * @attr {number} defaultValue - 默认值，默认 0
 * @attr {boolean} disabled - 只读，无法进行交互，默认 false
 * @attr {boolean} keyboard - 支持使用键盘操作，默认 true
 * @attr {number} value - 当前数，受控值
 * @event {function} onChange - 选择时的回调，参数为 value: number
 * @event {function} onBlur - 失去焦点时的回调
 * @event {function} onFocus - 获取焦点时的回调
 * @event {function} onHoverChange - 鼠标经过时数值变化的回调，参数为 value: number
 * @event {function} onKeyDown - 按键回调
 */
export interface RateProps extends RcRateProps {
  rootClassName?: string;
  tooltips?: (TooltipProps | string)[];
  size?: SizeType;
}

const Rate = React.forwardRef<RateRef, RateProps>((props, ref) => {
  const {
    prefixCls,
    className,
    rootClassName,
    style,
    tooltips,
    character = <StarFilled />,
    disabled: customDisabled,
    size,
    ...rest
  } = props;

  const characterRender: RcCharacterRender = (node, { index = 0 }) => {
    if (!tooltips) {
      return node;
    }

    const tooltipsItem = tooltips[index];

    if (isPlainObject<TooltipProps>(tooltipsItem)) {
      return <Tooltip {...tooltipsItem}>{node}</Tooltip>;
    }

    return <Tooltip title={tooltipsItem}>{node}</Tooltip>;
  };

  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
  } = useComponentConfig('rate');

  const ratePrefixCls = getPrefixCls('rate', prefixCls);

  // Style
  const [hashId, cssVarCls] = useStyle(ratePrefixCls);

  const mergedStyle: React.CSSProperties = { ...contextStyle, ...style };

  // ===================== Disabled =====================
  const disabled = React.useContext(DisabledContext);
  const mergedDisabled = customDisabled ?? disabled;

  // ===================== Size =====================
  const mergedSize = useSize((ctx) => size ?? ctx);

  return (
    <RcRate
      ref={ref}
      character={character}
      characterRender={characterRender}
      disabled={mergedDisabled}
      {...rest}
      className={clsx(
        {
          [`${ratePrefixCls}-large`]: mergedSize === 'large',
          [`${ratePrefixCls}-small`]: mergedSize === 'small',
        },
        className,
        rootClassName,
        hashId,
        cssVarCls,
        contextClassName,
      )}
      style={mergedStyle}
      prefixCls={ratePrefixCls}
      direction={direction}
    />
  );
});

if (process.env.NODE_ENV !== 'production') {
  Rate.displayName = 'Rate';
}

export default Rate;
