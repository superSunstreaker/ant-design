import type React from 'react';
import type {
  ColorGenInput,
  ColorPickerProps as RcColorPickerProps,
} from '@rc-component/color-picker';

import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import type { SizeType } from '../config-provider/SizeContext';
import type { PopoverProps } from '../popover';
import type { TooltipPlacement } from '../tooltip';
import type { AggregationColor } from './color';

export type { ColorGenInput };

export type Colors<T> = {
  color: ColorGenInput<T>;
  percent: number;
}[];

export const FORMAT_HEX = 'hex';
export const FORMAT_RGB = 'rgb';
export const FORMAT_HSB = 'hsb';

export type ColorFormatType = typeof FORMAT_HEX | typeof FORMAT_RGB | typeof FORMAT_HSB;

export interface PresetsItem {
  label: React.ReactNode;
  colors: (string | AggregationColor | LineGradientType)[];
  /**
   * Whether the initial state is collapsed
   * @since 5.11.0
   * @default true
   */
  defaultOpen?: boolean;
  /**
   * The key of the panel
   * @since 5.23.0
   */
  key?: React.Key;
}

export type TriggerType = 'click' | 'hover';

export type TriggerPlacement = TooltipPlacement; // Alias, to prevent breaking changes.

export type SingleValueType = AggregationColor | string;

export type LineGradientType = {
  color: SingleValueType;
  percent: number;
}[];

export type ColorValueType = SingleValueType | null | LineGradientType;

export type ModeType = 'single' | 'gradient';

export type ColorPickerSemanticType = {
  classNames?: {
    root?: string;
    body?: string;
    content?: string;
    description?: string;
    popup?: { root?: string };
  };
  styles?: {
    root?: React.CSSProperties;
    body?: React.CSSProperties;
    content?: React.CSSProperties;
    description?: React.CSSProperties;
    popupOverlayInner?: React.CSSProperties;
    popup?: { root?: React.CSSProperties };
  };
};

export type ColorPickerSemanticAllType = GenerateSemantic<
  ColorPickerSemanticType,
  ColorPickerProps
>;

/**
 * @summary ColorPicker 颜色选择器 - 用于选择颜色
 * @attr {ModeType | ModeType[]} mode - 选择器模式，用于配置单色与渐变，可选值为 single / gradient，默认 single
 * @attr {ColorValueType} value - 颜色的值
 * @attr {ColorValueType} defaultValue - 颜色默认的值
 * @attr {React.ReactNode} children - 颜色选择器的触发器
 * @attr {boolean} open - 是否显示弹出窗口
 * @attr {boolean} disabled - 禁用颜色选择器
 * @attr {TriggerPlacement} placement - 弹出窗口的位置，默认 bottomLeft
 * @attr {TriggerType} trigger - 颜色选择器的触发模式，可选值为 hover / click，默认 click
 * @attr {ColorFormatType} format - 颜色格式，可选值为 hex / rgb / hsb
 * @attr {ColorFormatType} defaultFormat - 颜色格式默认的值，默认 hex
 * @attr {boolean} allowClear - 允许清除选择的颜色，默认 false
 * @attr {PresetsItem[]} presets - 预设的颜色
 * @attr {boolean | { pointAtCenter?: boolean }} arrow - 配置弹出的箭头，默认 true
 * @attr {(panel: React.ReactNode, extra: { components: { Picker: React.FC; Presets: React.FC } }) => React.ReactNode} panelRender - 自定义渲染面板
 * @attr {boolean | ((color: AggregationColor) => React.ReactNode)} showText - 显示颜色文本
 * @attr {SizeType} size - 设置触发器大小，可选值为 large / medium / small，默认 medium
 * @attr {ColorPickerSemanticAllType['classNamesAndFn']} classNames - 自定义各语义化结构的 class
 * @attr {ColorPickerSemanticAllType['stylesAndFn']} styles - 自定义各语义化结构的行内 style
 * @attr {string} rootClassName - 根节点类名
 * @attr {boolean} disabledAlpha - 禁用透明度
 * @attr {boolean} disabledFormat - 禁用选择颜色格式
 * @attr {(triggerNode?: HTMLElement) => HTMLElement} getPopupContainer - 定义浮层的容器
 * @attr {boolean | AdjustOverflow} autoAdjustOverflow - 浮层被遮挡时自动调整位置
 * @attr {boolean} destroyTooltipOnHide - 已废弃，关闭后是否销毁弹窗
 * @attr {boolean} destroyOnHidden - 关闭后是否销毁弹窗，默认 false
 * @event {(open: boolean) => void} onOpenChange - 当 open 被改变时的回调
 * @event {(format?: ColorFormatType) => void} onFormatChange - 颜色格式变化的回调
 * @event {(value: AggregationColor, css: string) => void} onChange - 颜色变化的回调
 * @event {() => void} onClear - 清除的回调
 * @event {(value: AggregationColor) => void} onChangeComplete - 颜色选择完成的回调
 */
export type ColorPickerProps = Omit<
  RcColorPickerProps,
  | 'onChange'
  | 'value'
  | 'defaultValue'
  | 'panelRender'
  | 'disabledAlpha'
  | 'onChangeComplete'
  | 'components'
> & {
  mode?: ModeType | ModeType[];
  value?: ColorValueType;
  defaultValue?: ColorValueType;
  children?: React.ReactNode;
  open?: boolean;
  disabled?: boolean;
  placement?: TriggerPlacement;
  trigger?: TriggerType;
  format?: ColorFormatType;
  defaultFormat?: ColorFormatType;
  allowClear?: boolean;
  presets?: PresetsItem[];
  arrow?: boolean | { pointAtCenter?: boolean };
  panelRender?: (
    panel: React.ReactNode,
    extra: { components: { Picker: React.FC; Presets: React.FC } },
  ) => React.ReactNode;
  showText?: boolean | ((color: AggregationColor) => React.ReactNode);
  size?: SizeType;
  classNames?: ColorPickerSemanticAllType['classNamesAndFn'];
  styles?: ColorPickerSemanticAllType['stylesAndFn'];
  rootClassName?: string;
  disabledAlpha?: boolean;
  [key: `data-${string}`]: string;
  onOpenChange?: (open: boolean) => void;
  onFormatChange?: (format?: ColorFormatType) => void;
  onChange?: (value: AggregationColor, css: string) => void;
  onClear?: () => void;
  onChangeComplete?: (value: AggregationColor) => void;
  disabledFormat?: boolean;
} & Pick<
    PopoverProps,
    'getPopupContainer' | 'autoAdjustOverflow' | 'destroyTooltipOnHide' | 'destroyOnHidden'
  >;
