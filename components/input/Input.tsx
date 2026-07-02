import React, { forwardRef, useContext, useEffect, useRef } from 'react';
import type { InputRef, InputProps as RcInputProps } from '@rc-component/input';
import RcInput from '@rc-component/input';
import { composeRef, triggerFocus } from '@rc-component/util';
import type { InputFocusOptions } from '@rc-component/util';
import { clsx } from 'clsx';

import ContextIsolator from '../_util/ContextIsolator';
import { useAllowClear } from '../_util/hooks';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import type { InputStatus } from '../_util/statusUtils';
import { getMergedStatus, getStatusClassNames } from '../_util/statusUtils';
import { devUseWarning } from '../_util/warning';
import type { Variant } from '../config-provider';
import { useComponentConfig } from '../config-provider/context';
import DisabledContext from '../config-provider/DisabledContext';
import useCSSVarCls from '../config-provider/hooks/useCSSVarCls';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import { FormItemInputContext } from '../form/context';
import useVariant from '../form/hooks/useVariants';
import { useCompactItemContext } from '../space/Compact';
import useRemovePasswordTimeout from './hooks/useRemovePasswordTimeout';
import useStyle, { useSharedStyle } from './style';
import { hasPrefixSuffix } from './utils';

export type { InputFocusOptions };
export type { InputRef };
export { triggerFocus };

export type InputSemanticType = {
  classNames?: {
    root?: string;
    prefix?: string;
    suffix?: string;
    clear?: string;
    input?: string;
    count?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    prefix?: React.CSSProperties;
    suffix?: React.CSSProperties;
    clear?: React.CSSProperties;
    input?: React.CSSProperties;
    count?: React.CSSProperties;
  };
};

export type InputSemanticAllType = GenerateSemantic<InputSemanticType, InputProps>;

/**
 * @summary Input 输入框 - 通过鼠标或键盘输入内容，是最基础的表单域的包装
 * @attr {string} rootClassName - 设置根节点的 className
 * @attr {SizeType} size - 控件大小，可选值为 large / medium / small，标准表单内限制为 medium
 * @attr {boolean} disabled - 是否禁用状态，默认 false
 * @attr {InputStatus} status - 设置校验状态，可选值为 error / warning
 * @attr {React.ReactNode} addonBefore - 已废弃，请使用 Space.Compact 替换，设置前置标签
 * @attr {React.ReactNode} addonAfter - 已废弃，请使用 Space.Compact 替换，设置后置标签
 * @attr {boolean} bordered - 已废弃，请使用 variant="borderless" 代替，是否有边框，默认 true
 * @attr {Variant} variant - 形态变体，可选值为 outlined / borderless / filled / underlined，默认 outlined
 * @attr {InputSemanticAllType['classNamesAndFn']} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {InputSemanticAllType['stylesAndFn']} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 * @attr {string} type - 声明 input 类型，同原生 input 标签的 type 属性，默认 text
 * @attr {string} value - 输入框内容
 * @attr {string} defaultValue - 输入框默认内容
 * @attr {number} maxLength - 最大长度
 * @attr {string} id - 输入框的 id
 * @attr {React.ReactNode} prefix - 带有前缀图标的 input
 * @attr {React.ReactNode} suffix - 带有后缀图标的 input
 * @attr {boolean | { clearIcon: ReactNode, disabled?: boolean }} allowClear - 可以点击清除图标删除内容
 * @attr {boolean | object} showCount - 是否展示字数，默认 false
 * @attr {CountConfig} count - 字符计数配置
 * @event {function} onChange - 输入框内容变化时的回调
 * @event {function} onPressEnter - 按下回车的回调
 * @event {function} onClear - 按下清除按钮的回调
 */
export interface InputProps
  extends Omit<
    RcInputProps,
    | 'wrapperClassName'
    | 'groupClassName'
    | 'inputClassName'
    | 'affixWrapperClassName'
    | 'classes'
    | 'classNames'
    | 'styles'
  > {
  rootClassName?: string;
  size?: SizeType;
  disabled?: boolean;
  status?: InputStatus;
  /**
   * @deprecated Use `Space.Compact` instead.
   *
   * @example
   * ```tsx
   * import { Space, Input } from 'antd';
   *
   * <Space.Compact>
   *   {addon}
   *   <Input defaultValue="name" />
   * </Space.Compact>
   * ```
   */
  addonBefore?: React.ReactNode;
  /**
   * @deprecated Use `Space.Compact` instead.
   *
   * @example
   * ```tsx
   * import { Space, Input } from 'antd';
   *
   * <Space.Compact>
   *   <Input defaultValue="name" />
   *   {addon}
   * </Space.Compact>
   * ```
   */
  addonAfter?: React.ReactNode;
  /** @deprecated Use `variant="borderless"` instead. */
  bordered?: boolean;
  /**
   * @since 5.13.0
   * @default "outlined"
   */
  variant?: Variant;
  classNames?: InputSemanticAllType['classNamesAndFn'];
  styles?: InputSemanticAllType['stylesAndFn'];
  [key: `data-${string}`]: string | undefined;
}

const Input = forwardRef<InputRef, InputProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    bordered = true,
    status: customStatus,
    size: customSize,
    disabled: customDisabled,
    onBlur,
    onFocus,
    suffix,
    allowClear,
    addonAfter,
    addonBefore,
    className,
    style,
    styles,
    rootClassName,
    onChange,
    classNames,
    variant: customVariant,
    ...rest
  } = props;

  if (process.env.NODE_ENV !== 'production') {
    const { deprecated } = devUseWarning('Input');
    [
      ['bordered', 'variant'],
      ['addonAfter', 'Space.Compact'],
      ['addonBefore', 'Space.Compact'],
    ].forEach(([prop, newProp]) => {
      deprecated(!(prop in props), prop, newProp);
    });
  }

  const {
    getPrefixCls,
    direction,
    allowClear: contextAllowClear,
    autoComplete: contextAutoComplete,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('input');

  const prefixCls = getPrefixCls('input', customizePrefixCls);
  const inputRef = useRef<InputRef>(null);

  // Style
  const rootCls = useCSSVarCls(prefixCls);
  const [hashId, cssVarCls] = useSharedStyle(prefixCls, rootClassName);
  useStyle(prefixCls, rootCls);

  // ===================== Compact Item =====================
  const { compactSize, compactItemClassnames } = useCompactItemContext(prefixCls, direction);

  // ===================== Size =====================
  const mergedSize = useSize((ctx) => customSize ?? compactSize ?? ctx);

  // ===================== Disabled =====================
  const disabled = React.useContext(DisabledContext);
  const mergedDisabled = customDisabled ?? disabled;

  // =========== Merged Props for Semantic ==========
  const mergedProps: InputProps = {
    ...props,
    size: mergedSize,
    disabled: mergedDisabled,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    InputSemanticAllType['classNames'],
    InputSemanticAllType['styles'],
    InputProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  // ===================== Status =====================
  const { status: contextStatus, hasFeedback, feedbackIcon } = useContext(FormItemInputContext);
  const mergedStatus = getMergedStatus(contextStatus, customStatus);

  // ===================== Focus warning =====================
  const inputHasPrefixSuffix = hasPrefixSuffix(props) || !!hasFeedback;
  const prevHasPrefixSuffixRef = useRef<boolean>(inputHasPrefixSuffix);

  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Input');

    useEffect(() => {
      if (inputHasPrefixSuffix && !prevHasPrefixSuffixRef.current) {
        warning(
          document.activeElement === inputRef.current?.input,
          'usage',
          `When Input is focused, dynamic add or remove prefix / suffix will make it lose focus caused by dom structure change. Read more: https://ant.design/components/input/#FAQ`,
        );
      }
      prevHasPrefixSuffixRef.current = inputHasPrefixSuffix;
    }, [inputHasPrefixSuffix]);
  }

  // ===================== Remove Password value =====================
  const removePasswordTimeout = useRemovePasswordTimeout(inputRef, true);

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    removePasswordTimeout();
    onBlur?.(e);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    removePasswordTimeout();
    onFocus?.(e);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    removePasswordTimeout();
    onChange?.(e);
  };

  const suffixNode = (hasFeedback || suffix) && (
    <>
      {suffix}
      {hasFeedback && feedbackIcon}
    </>
  );

  const mergedAllowClear = useAllowClear({ allowClear, contextAllowClear, componentName: 'Input' });

  const [variant, enableVariantCls] = useVariant('input', customVariant, bordered);

  return (
    <RcInput
      ref={composeRef(ref, inputRef)}
      prefixCls={prefixCls}
      autoComplete={contextAutoComplete}
      {...rest}
      disabled={mergedDisabled}
      onBlur={handleBlur}
      onFocus={handleFocus}
      style={mergedStyles.root}
      styles={mergedStyles}
      suffix={suffixNode}
      allowClear={mergedAllowClear}
      className={clsx(
        className,
        rootClassName,
        cssVarCls,
        rootCls,
        compactItemClassnames,
        contextClassName,
        mergedClassNames.root,
      )}
      onChange={handleChange}
      addonBefore={
        addonBefore && (
          <ContextIsolator form space>
            {addonBefore}
          </ContextIsolator>
        )
      }
      addonAfter={
        addonAfter && (
          <ContextIsolator form space>
            {addonAfter}
          </ContextIsolator>
        )
      }
      classNames={{
        ...mergedClassNames,
        input: clsx(
          {
            [`${prefixCls}-sm`]: mergedSize === 'small',
            [`${prefixCls}-lg`]: mergedSize === 'large',
            [`${prefixCls}-rtl`]: direction === 'rtl',
          },
          mergedClassNames.input,
          hashId,
        ),
        variant: clsx(
          {
            [`${prefixCls}-${variant}`]: enableVariantCls,
          },
          getStatusClassNames(prefixCls, mergedStatus),
        ),
        affixWrapper: clsx(
          {
            [`${prefixCls}-affix-wrapper-sm`]: mergedSize === 'small',
            [`${prefixCls}-affix-wrapper-lg`]: mergedSize === 'large',
            [`${prefixCls}-affix-wrapper-rtl`]: direction === 'rtl',
          },
          hashId,
        ),
        wrapper: clsx(
          {
            [`${prefixCls}-group-rtl`]: direction === 'rtl',
          },
          hashId,
        ),
        groupWrapper: clsx(
          {
            [`${prefixCls}-group-wrapper-sm`]: mergedSize === 'small',
            [`${prefixCls}-group-wrapper-lg`]: mergedSize === 'large',
            [`${prefixCls}-group-wrapper-rtl`]: direction === 'rtl',
            [`${prefixCls}-group-wrapper-${variant}`]: enableVariantCls,
          },
          getStatusClassNames(`${prefixCls}-group-wrapper`, mergedStatus, hasFeedback),
          hashId,
        ),
      }}
    />
  );
});

if (process.env.NODE_ENV !== 'production') {
  Input.displayName = 'Input';
}

export default Input;
