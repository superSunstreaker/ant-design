import type React from 'react';

import type { Orientation } from '../_util/hooks';
import type { AnyObject, CustomComponent, LiteralUnion } from '../_util/type';
import type { SizeType } from '../config-provider/SizeContext';

/**
 * @summary Flex 弹性布局 - 用于对齐的弹性布局容器
 * @attr {boolean} vertical - flex 主轴的方向是否垂直，使用 flex-direction: column，默认 false
 * @attr {Orientation} orientation - 主轴的方向类型，可选值为 horizontal / vertical，默认 horizontal
 * @attr {boolean | React.CSSProperties['flexWrap']} wrap - 设置元素单行显示还是多行显示，默认 nowrap
 * @attr {React.CSSProperties['justifyContent']} justify - 设置元素在主轴方向上的对齐方式，默认 normal
 * @attr {React.CSSProperties['alignItems']} align - 设置元素在交叉轴方向上的对齐方式，默认 normal
 * @attr {React.CSSProperties['flex']} flex - flex CSS 简写属性，默认 normal
 * @attr {LiteralUnion<SizeType, React.CSSProperties['gap']>} gap - 设置网格之间的间隙，可选值为 small / medium / large 或自定义值
 * @attr {CustomComponent<P>} component - 自定义元素类型，默认 div
 * @attr {string} prefixCls - 设置样式的 className 前缀
 * @attr {string} rootClassName - 设置根节点的 className
 * @attr {React.HTMLAttributes<HTMLElement>} className - 自定义容器类名
 * @attr {React.CSSProperties} style - 自定义容器样式
 */
export interface FlexProps<P = AnyObject> extends React.HTMLAttributes<HTMLElement> {
  prefixCls?: string;
  rootClassName?: string;
  vertical?: boolean;
  orientation?: Orientation;
  wrap?: boolean | React.CSSProperties['flexWrap'];
  justify?: React.CSSProperties['justifyContent'];
  align?: React.CSSProperties['alignItems'];
  flex?: React.CSSProperties['flex'];
  gap?: LiteralUnion<SizeType, React.CSSProperties['gap']>;
  component?: CustomComponent<P>;
}
