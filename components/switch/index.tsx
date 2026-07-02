import * as React from 'react';
import LoadingOutlined from '@ant-design/icons/LoadingOutlined';
import RcSwitch from '@rc-component/switch';
import type { SwitchChangeEventHandler, SwitchClickEventHandler } from '@rc-component/switch';
import { useControlledState } from '@rc-component/util';
import { clsx } from 'clsx';

import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { devUseWarning } from '../_util/warning';
import Wave from '../_util/wave';
import { useComponentConfig } from '../config-provider/context';
import DisabledContext from '../config-provider/DisabledContext';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import useStyle from './style';

/**
 * Note: `default` is deprecated and will be removed in v7, please use `medium` instead.
 */
export type SwitchSize = Exclude<SizeType, 'large'> | 'default';

export type { SwitchChangeEventHandler, SwitchClickEventHandler };

export type SwitchSemanticType = {
  classNames?: {
    root?: string;
    content?: string;
    indicator?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    content?: React.CSSProperties;
    indicator?: React.CSSProperties;
  };
};

export type SwitchSemanticAllType = GenerateSemantic<SwitchSemanticType, SwitchProps>;

/**
 * @summary Switch 开关 - 使用开关切换两种状态之间
 * @attr {boolean} checked - 指定当前是否选中，默认 false
 * @attr {boolean} defaultChecked - 初始是否选中，默认 false
 * @attr {boolean} value - checked 的别名
 * @attr {boolean} defaultValue - defaultChecked 的别名
 * @attr {React.ReactNode} checkedChildren - 选中时的内容
 * @attr {React.ReactNode} unCheckedChildren - 非选中时的内容
 * @attr {boolean} disabled - 是否禁用，默认 false
 * @attr {boolean} loading - 是否加载中，默认 false
 * @attr {boolean} autoFocus - 是否自动获取焦点
 * @attr {SwitchSize} size - 开关大小，可选值为 middle / small，默认 middle
 * @attr {string} title - 原生 title 提示
 * @attr {number} tabIndex - tabindex 属性
 * @attr {string} id - 元素 id
 * @attr {string} prefixCls - 样式类名前缀
 * @attr {string} className - 自定义类名
 * @attr {string} rootClassName - 根节点自定义类名
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {object} classNames - 语义化 className 配置，支持对象或函数
 * @attr {object} styles - 语义化 style 配置，支持对象或函数
 * @event {SwitchChangeEventHandler} onChange - 变化时的回调函数
 * @event {SwitchClickEventHandler} onClick - 点击时的回调函数
 */
export interface SwitchProps {
  prefixCls?: string;
  size?: SwitchSize;
  className?: string;
  rootClassName?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  /**
   * Alias for `checked`.
   * @since 5.12.0
   */
  value?: boolean;
  /**
   * Alias for `defaultChecked`.
   * @since 5.12.0
   */
  defaultValue?: boolean;
  onChange?: SwitchChangeEventHandler;
  onClick?: SwitchClickEventHandler;
  checkedChildren?: React.ReactNode;
  unCheckedChildren?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  autoFocus?: boolean;
  style?: React.CSSProperties;
  title?: string;
  tabIndex?: number;
  id?: string;
  classNames?: SwitchSemanticAllType['classNamesAndFn'];
  styles?: SwitchSemanticAllType['stylesAndFn'];
}

const InternalSwitch = React.forwardRef<HTMLButtonElement, SwitchProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    size: customizeSize,
    disabled: customDisabled,
    loading,
    className,
    rootClassName,
    style,
    checked: checkedProp,
    value,
    defaultChecked: defaultCheckedProp,
    defaultValue,
    onChange,
    styles,
    classNames,
    ...restProps
  } = props;

  const [checked, setChecked] = useControlledState<boolean>(
    defaultCheckedProp ?? defaultValue ?? false,
    checkedProp ?? value,
  );

  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('switch');

  // ===================== Disabled =====================
  const disabled = React.useContext(DisabledContext);
  const mergedDisabled = (customDisabled ?? disabled) || loading;

  const prefixCls = getPrefixCls('switch', customizePrefixCls);

  // Style
  const [hashId, cssVarCls] = useStyle(prefixCls);

  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Switch');
    warning.deprecated(customizeSize !== 'default', 'size="default"', 'size="medium"');
  }

  const mergedSize = useSize(customizeSize);

  const mergedProps: SwitchProps = {
    ...props,
    size: mergedSize,
    disabled: mergedDisabled,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    SwitchSemanticAllType['classNames'],
    SwitchSemanticAllType['styles'],
    SwitchProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  const loadingIcon = (
    <div
      className={clsx(`${prefixCls}-handle`, mergedClassNames.indicator)}
      style={mergedStyles.indicator}
    >
      {loading && <LoadingOutlined className={`${prefixCls}-loading-icon`} />}
    </div>
  );

  const classes = clsx(
    contextClassName,
    {
      [`${prefixCls}-small`]: mergedSize === 'small',
      [`${prefixCls}-loading`]: loading,
      [`${prefixCls}-rtl`]: direction === 'rtl',
    },
    className,
    rootClassName,
    mergedClassNames.root,
    hashId,
    cssVarCls,
  );

  const changeHandler: SwitchChangeEventHandler = (...args) => {
    setChecked(args[0]);
    onChange?.(...args);
  };

  return (
    <Wave component="Switch" disabled={mergedDisabled}>
      <RcSwitch
        {...restProps}
        classNames={mergedClassNames}
        styles={mergedStyles}
        checked={checked}
        onChange={changeHandler}
        prefixCls={prefixCls}
        className={classes}
        style={mergedStyles.root}
        disabled={mergedDisabled}
        ref={ref}
        loadingIcon={loadingIcon}
      />
    </Wave>
  );
});

type CompoundedComponent = typeof InternalSwitch & {
  /** @internal */
  __ANT_SWITCH: boolean;
};

const Switch = InternalSwitch as CompoundedComponent;

Switch.__ANT_SWITCH = true;

if (process.env.NODE_ENV !== 'production') {
  Switch.displayName = 'Switch';
}

export default Switch;
