import type { ReactNode } from 'react';
import type {
  TourProps as RCTourProps,
  TourStepProps as RCTourStepProps,
} from '@rc-component/tour';

import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';

export type TourSemanticType = {
  classNames?: {
    root?: string;
    cover?: string;
    close?: string;
    mask?: string;
    section?: string;
    footer?: string;
    actions?: string;
    indicator?: string;
    indicators?: string;
    header?: string;
    title?: string;
    description?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    cover?: React.CSSProperties;
    close?: React.CSSProperties;
    mask?: React.CSSProperties;
    section?: React.CSSProperties;
    footer?: React.CSSProperties;
    actions?: React.CSSProperties;
    indicator?: React.CSSProperties;
    indicators?: React.CSSProperties;
    header?: React.CSSProperties;
    title?: React.CSSProperties;
    description?: React.CSSProperties;
  };
};

export type TourSemanticAllType = GenerateSemantic<TourSemanticType, TourProps>;

/**
 * @summary Tour 漫游式引导 - 用于分步引导用户了解产品功能的气泡组件
 * @attr {TourStepProps[]} steps - 引导步骤配置
 * @attr {string} prefixCls - 样式类名前缀
 * @attr {number} current - 当前处于哪一步
 * @attr {boolean} keyboard - 是否启用键盘快捷行为，默认 true
 * @attr {(current: number, total: number) => ReactNode} indicatorsRender - 自定义指示器
 * @attr {(originNode: ReactNode, info: { current: number, total: number }) => ReactNode} actionsRender - 自定义操作按钮
 * @attr {'default' | 'primary'} type - 类型，影响底色与文字颜色，默认 default
 * @attr {object} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {object} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 * @attr {string} className - 自定义类名
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {boolean | { pointAtCenter: boolean }} arrow - 是否显示箭头，包含是否指向元素中心的配置，默认 true
 * @attr {React.ReactNode} closeIcon - 自定义关闭按钮
 * @attr {boolean} disabledInteraction - 禁用高亮区域交互，默认 false
 * @attr {{ offset?: number | [number, number]; radius?: number }} gap - 控制高亮区域的圆角边框和显示间距
 * @attr {string} placement - 引导卡片相对于目标元素的位置，可选值为 center / left / leftTop / leftBottom / right / rightTop / rightBottom / top / topLeft / topRight / bottom / bottomLeft / bottomRight，默认 bottom
 * @attr {boolean | { style?: React.CSSProperties; color?: string; }} mask - 是否启用蒙层，也可传入配置改变蒙层样式和填充色，默认 true
 * @attr {boolean} open - 打开引导
 * @attr {boolean | ScrollIntoViewOptions} scrollIntoViewOptions - 是否支持当前元素滚动到视窗内，默认 true
 * @attr {number} zIndex - Tour 的层级，默认 1001
 * @attr {(node: HTMLElement) => HTMLElement} getPopupContainer - 设置 Tour 浮层的渲染节点，默认是 body
 * @event {Function} onClose - 关闭引导时的回调函数
 * @event {Function} onFinish - 引导完成时的回调
 * @event {(current: number) => void} onChange - 步骤改变时的回调，current 为当前的步骤
 */
export interface TourProps extends Omit<RCTourProps, 'renderPanel' | 'classNames' | 'styles'> {
  steps?: TourStepProps[];
  prefixCls?: string;
  current?: number;
  keyboard?: boolean;
  indicatorsRender?: (current: number, total: number) => ReactNode;
  actionsRender?: TourStepProps['actionsRender'];
  type?: 'default' | 'primary'; //	default type, affects the background color and text color
  classNames?: TourSemanticAllType['classNamesAndFn'];
  styles?: TourSemanticAllType['stylesAndFn'];
  className?: string;
  style?: React.CSSProperties;
}

export interface TourStepProps extends Omit<RCTourStepProps, 'styles' | 'classNames'> {
  cover?: ReactNode; // Display pictures or videos
  nextButtonProps?: {
    children?: ReactNode;
    onClick?: () => void;
    className?: string;
    style?: React.CSSProperties;
  };
  prevButtonProps?: {
    children?: ReactNode;
    onClick?: () => void;
    className?: string;
    style?: React.CSSProperties;
  };
  indicatorsRender?: (current: number, total: number) => ReactNode;
  actionsRender?: (originNode: ReactNode, info: { current: number; total: number }) => ReactNode;
  type?: 'default' | 'primary'; //	default type, affects the background color and text color
  classNames?: TourSemanticAllType['classNames'];
  styles?: TourSemanticAllType['styles'];
}

export interface TourLocale {
  Next: string;
  Previous: string;
  Finish: string;
}
