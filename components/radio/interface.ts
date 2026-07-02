import type * as React from 'react';

import type { Orientation } from '../_util/hooks';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import type { AbstractCheckboxProps } from '../checkbox/Checkbox';
import type { AbstractCheckboxGroupProps } from '../checkbox/Group';
import type { SizeType } from '../config-provider/SizeContext';

export type { CheckboxRef as RadioRef } from '@rc-component/checkbox';
export type RadioGroupButtonStyle = 'outline' | 'solid';
export type RadioGroupOptionType = 'default' | 'button';

/**
 * @summary RadioGroup 单选组合 - 用于包裹一组 Radio，在多个备选项中选中单个状态
 * @attr {any} defaultValue - 默认选中的值
 * @attr {any} value - 用于设置当前选中的值
 * @attr {SizeType} size - 大小，只对按钮样式生效，可选 large / medium / small
 * @attr {boolean} disabled - 禁选所有子单选器，默认 false
 * @attr {string} name - RadioGroup 下所有 input[type="radio"] 的 name 属性
 * @attr {React.ReactNode} children - 子元素
 * @attr {string} id - id 属性
 * @attr {RadioGroupOptionType} optionType - 用于设置 Radio options 类型，可选 default / button，默认 default
 * @attr {Orientation} orientation - 排列方向，可选 horizontal / vertical，默认 horizontal
 * @attr {RadioGroupButtonStyle} buttonStyle - RadioButton 的风格样式，可选 outline / solid，默认 outline
 * @attr {boolean} block - 将 RadioGroup 宽度调整为其父宽度的选项，默认 false
 * @attr {boolean} vertical - 值为 true 时 Radio Group 为垂直方向，默认 false
 * @event {RadioChangeEvent} onChange - 选项变化时的回调函数
 * @event {React.MouseEvent<HTMLDivElement>} onMouseEnter - 鼠标进入回调
 * @event {React.MouseEvent<HTMLDivElement>} onMouseLeave - 鼠标离开回调
 * @event {React.FocusEvent<HTMLDivElement>} onFocus - 获取焦点回调
 * @event {React.FocusEvent<HTMLDivElement>} onBlur - 失去焦点回调
 */
export interface RadioGroupProps extends AbstractCheckboxGroupProps {
  defaultValue?: any;
  value?: any;
  onChange?: (e: RadioChangeEvent) => void;
  size?: SizeType;
  disabled?: boolean;
  onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
  name?: string;
  children?: React.ReactNode;
  id?: string;
  optionType?: RadioGroupOptionType;
  orientation?: Orientation;
  buttonStyle?: RadioGroupButtonStyle;
  onFocus?: React.FocusEventHandler<HTMLDivElement>;
  onBlur?: React.FocusEventHandler<HTMLDivElement>;
  block?: boolean;
  vertical?: boolean;
}

export interface RadioGroupContextProps {
  onChange: (e: RadioChangeEvent) => void;
  value: any;
  disabled?: boolean;
  name?: string;
  /**
   * Control the appearance for Radio to display as button or not
   *
   * @default 'default'
   * @internal
   */
  optionType?: RadioGroupOptionType;
  block?: boolean;
}

export type RadioSemanticType = {
  classNames?: {
    root?: string;
    icon?: string;
    label?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    icon?: React.CSSProperties;
    label?: React.CSSProperties;
  };
};

export type RadioSemanticAllType = GenerateSemantic<RadioSemanticType, RadioProps>;

/**
 * @summary Radio 单选框 - 用于在多个备选项中选中单个状态
 * @attr {boolean} checked - 指定当前是否选中，默认 false
 * @attr {boolean} defaultChecked - 初始是否选中，默认 false
 * @attr {boolean} disabled - 禁用 Radio，默认 false
 * @attr {any} value - 根据 value 进行比较，判断是否选中
 * @attr {RadioGroupOptionType} optionType - 用于设置 Radio 类型，可选 default / button，默认 default
 * @attr {RadioSemanticAllType['classNamesAndFn']} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {RadioSemanticAllType['stylesAndFn']} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 */
export interface RadioProps extends AbstractCheckboxProps<RadioChangeEvent> {
  /**
   * Control the appearance for Radio to display as button or not
   *
   * @default 'default'
   * @internal
   */
  optionType?: RadioGroupOptionType;
  classNames?: RadioSemanticAllType['classNamesAndFn'];
  styles?: RadioSemanticAllType['stylesAndFn'];
}

export interface RadioChangeEventTarget extends RadioProps {
  checked: boolean;
}

export interface RadioChangeEvent {
  target: RadioChangeEventTarget;
  stopPropagation: () => void;
  preventDefault: () => void;
  nativeEvent: MouseEvent;
}

export type RadioOptionTypeContextProps = RadioGroupOptionType;
