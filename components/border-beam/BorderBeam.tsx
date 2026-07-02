import React, { useMemo } from 'react';
import { unit } from '@ant-design/cssinjs';
import { clsx } from 'clsx';

import { isNonNullable, isNumber, isString } from '../_util/is';
import { useComponentConfig } from '../config-provider/context';
import { genCssVar } from '../theme/util/genStyleUtils';
import BorderBeamEffect from './BorderBeamEffect';
import useBorderSize from './hooks/useBorderSize';
import useChildDom from './hooks/useChildDom';
import useStyle from './style';
import { getBorderBeamGradient } from './util';
import type { BorderBeamColor } from './util';

export type { BorderBeamColor, BorderBeamGradient } from './util';

const getInset = (width: number | string) => {
  return isString(width) ? `calc(-1 * ${width})` : `-${width}px`;
};

/**
 * @summary BorderBeam 边框流光 - 为容器边框提供持续流动的装饰性高亮效果
 * @attr {string} prefixCls - 设置样式的伪类前缀
 * @attr {string} className - 自定义类名
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {React.ReactNode} children - 装饰内容
 * @attr {BorderBeamColor} color - 流光颜色配置，支持单色字符串或渐变停靠点数组
 * @attr {number} duration - 流光完成一圈动画的时间，单位秒，默认 6
 * @attr {number | string} lineWidth - 流光线宽，数字类型按像素处理，默认 1px
 * @attr {number | string} outset - 流光层相对容器边缘的外扩距离，遇到裁剪容器时可设为 0
 * @attr {number | string} size - 流光可见段的尺寸，数字类型按像素处理，默认 100
 */
export interface BorderBeamProps {
  prefixCls?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  color?: BorderBeamColor;
  duration?: number;
  lineWidth?: number | string;
  outset?: number | string;
  size?: number | string;
}

const BorderBeam: React.FC<React.PropsWithChildren<BorderBeamProps>> = (props) => {
  const {
    prefixCls: customizePrefixCls,
    className,
    style,
    children,
    color,
    duration,
    lineWidth,
    outset,
    size,
  } = props;

  const {
    className: contextClassName,
    style: contextStyle,
    getPrefixCls,
  } = useComponentConfig('borderBeam');

  // ============================ Prefix ============================
  const prefixCls = getPrefixCls('border-beam', customizePrefixCls);
  const [hashId, cssVarCls] = useStyle(prefixCls);

  const [varName] = genCssVar(getPrefixCls(), 'border-beam');

  // ============================= Host =============================
  const [childNode, childDomNode] = useChildDom(children);
  const { borderWidth, borderRadius } = useBorderSize(childDomNode);
  const beamGradient = useMemo(() => getBorderBeamGradient(color), [color]);

  // ============================ Border ============================
  const insetOffset = useMemo<string>(() => {
    return isNonNullable(outset) ? getInset(outset) : borderWidth.map<string>(getInset).join(' ');
  }, [borderWidth, outset]);

  // ============================ Render ============================
  return (
    <>
      {childNode}
      <BorderBeamEffect
        prefixCls={prefixCls}
        hostDom={childDomNode}
        className={clsx(contextClassName, className, hashId, cssVarCls)}
        style={{
          ...contextStyle,
          ...style,
          ...(beamGradient && { [varName('beam-gradient')]: beamGradient }),
          ...(isNumber(duration) && duration > 0 && { [varName('duration')]: `${duration}s` }),
          ...(isNonNullable(lineWidth) && { [varName('line-width')]: unit(lineWidth) }),
          ...(isNonNullable(size) && { [varName('size')]: unit(size) }),
          [varName('inset-offset')]: insetOffset,
          [varName('border-radius')]: borderRadius,
        }}
      />
    </>
  );
};

if (process.env.NODE_ENV !== 'production') {
  BorderBeam.displayName = 'BorderBeam';
}

export default BorderBeam;
