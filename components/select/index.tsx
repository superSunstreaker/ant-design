// TODO: 4.0 - codemod should help to change `filterOption` to support node props.
import * as React from 'react';
import type {
  BaseOptionType,
  BaseSelectRef,
  DefaultOptionType,
  OptionProps,
  SelectProps as RcSelectProps,
  SearchConfig,
} from '@rc-component/select';
import RcSelect, { OptGroup, Option } from '@rc-component/select';
import { omit } from '@rc-component/util';
import { clsx } from 'clsx';

import { useZIndex } from '../_util/hooks';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import type { SelectCommonPlacement } from '../_util/motion';
import { getTransitionName } from '../_util/motion';
import normalizeIcon from '../_util/normalizeIcon';
import genPurePanel from '../_util/PurePanel';
import type { InputStatus } from '../_util/statusUtils';
import { getMergedStatus, getStatusClassNames } from '../_util/statusUtils';
import { devUseWarning } from '../_util/warning';
import { ConfigContext } from '../config-provider';
import type { Variant } from '../config-provider';
import { useComponentConfig } from '../config-provider/context';
import DefaultRenderEmpty from '../config-provider/defaultRenderEmpty';
import DisabledContext from '../config-provider/DisabledContext';
import useCSSVarCls from '../config-provider/hooks/useCSSVarCls';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import { FormItemInputContext } from '../form/context';
import useVariants from '../form/hooks/useVariants';
import { useCompactItemContext } from '../space/Compact';
import { useToken } from '../theme/internal';
import mergedBuiltinPlacements from './mergedBuiltinPlacements';
import useStyle from './style';
import useIcons from './useIcons';
import usePopupRender from './usePopupRender';
import useShowArrow from './useShowArrow';

type RawValue = string | number;

export type {
  BaseOptionType,
  DefaultOptionType,
  OptionProps,
  BaseSelectRef as RefSelectProps,
  SearchConfig,
};

export interface LabeledValue {
  key?: string;
  value: RawValue;
  label: React.ReactNode;
}

export type SelectSemanticType = {
  classNames?: {
    root?: string;
    prefix?: string;
    suffix?: string;
    input?: string;
    placeholder?: string;
    content?: string;
    item?: string;
    itemContent?: string;
    itemRemove?: string;
    clear?: string;
    popup?: {
      root?: string;
      listItem?: string;
      list?: string;
    };
  };
  styles?: {
    root?: React.CSSProperties;
    prefix?: React.CSSProperties;
    suffix?: React.CSSProperties;
    input?: React.CSSProperties;
    placeholder?: React.CSSProperties;
    content?: React.CSSProperties;
    item?: React.CSSProperties;
    itemContent?: React.CSSProperties;
    itemRemove?: React.CSSProperties;
    clear?: React.CSSProperties;
    popup?: {
      root?: React.CSSProperties;
      listItem?: React.CSSProperties;
      list?: React.CSSProperties;
    };
  };
};

export type SelectSemanticAllType = GenerateSemantic<SelectSemanticType, SelectProps>;

export type SelectValue = RawValue | RawValue[] | LabeledValue | LabeledValue[] | undefined;

export interface InternalSelectProps<
  ValueType = any,
  OptionType extends BaseOptionType | DefaultOptionType = DefaultOptionType,
> extends Omit<RcSelectProps<ValueType, OptionType>, 'mode' | 'styles' | 'classNames'> {
  rootClassName?: string;
  prefix?: React.ReactNode;
  suffixIcon?: React.ReactNode;
  size?: SizeType;
  disabled?: boolean;
  mode?: 'multiple' | 'tags' | 'SECRET_COMBOBOX_MODE_DO_NOT_USE' | 'combobox';
  /** @deprecated Use `variant` instead. */
  bordered?: boolean;
  /**
   * @deprecated `showArrow` is deprecated which will be removed in next major version. It will be a
   *   default behavior, you can hide it by setting `suffixIcon` to null.
   */
  showArrow?: boolean;
  /**
   * @since 5.13.0
   * @default "outlined"
   */
  variant?: Variant;
  classNames?: SelectSemanticAllType['classNamesAndFn'];
  styles?: SelectSemanticAllType['stylesAndFn'];
  loadingIcon?: React.ReactNode;
  showSearch?: boolean | (SearchConfig<OptionType> & { searchIcon?: React.ReactNode });
}

/**
 * @summary Select 选择器 - 下拉选择器，用于代替原生选择器或实现更优雅的多选器
 * @attr {'multiple' | 'tags'} mode - Select 的模式，可选值为 multiple / tags
 * @attr {ValueType} value - 指定当前选中的条目，多选时为数组
 * @attr {ValueType} defaultValue - 指定默认选中的条目
 * @attr {(Option | RawValue)[]} options - 数据化配置选项内容
 * @attr {'large' | 'middle' | 'small'} size - 选择框大小，默认 middle
 * @attr {boolean} disabled - 是否禁用，默认 false
 * @attr {'outlined' | 'borderless' | 'filled' | 'underlined'} variant - 形态变体，默认 outlined
 * @attr {'error' | 'warning'} status - 设置校验状态
 * @attr {boolean} allowClear - 自定义清除按钮，默认 false
 * @attr {boolean | SearchConfig} showSearch - 配置是否可搜索，单选默认 false，多选默认 true
 * @attr {boolean} loading - 加载中状态，默认 false
 * @attr {React.ReactNode} loadingIcon - 自定义的加载图标
 * @attr {React.ReactNode} prefix - 自定义前缀
 * @attr {React.ReactNode} suffixIcon - 自定义的选择框后缀图标
 * @attr {React.ReactNode} menuItemSelectedIcon - 自定义多选时当前选中条目的图标
 * @attr {React.ReactNode} removeIcon - 自定义的多选框清除图标
 * @attr {React.ReactNode} clearIcon - 自定义清除图标
 * @attr {number} listHeight - 设置弹窗滚动高度，默认 256
 * @attr {number} listItemHeight - 列表项高度
 * @attr {number} maxCount - 指定可选中的最多数量，仅在 multiple 或 tags 模式下生效
 * @attr {number | 'responsive'} maxTagCount - 最多显示多少个 tag
 * @attr {React.ReactNode | ((omittedValues) => ReactNode)} maxTagPlaceholder - 隐藏 tag 时显示的内容
 * @attr {number} maxTagTextLength - 最大显示的 tag 文本长度
 * @attr {boolean} labelInValue - 是否把每个选项的 label 包装到 value 中，默认 false
 * @attr {boolean} defaultActiveFirstOption - 是否默认高亮第一个选项，默认 true
 * @attr {boolean} defaultOpen - 是否默认展开下拉菜单
 * @attr {boolean} open - 是否展开下拉菜单
 * @attr {React.ReactNode} notFoundContent - 当下拉列表为空时显示的内容，默认 Not Found
 * @attr {string} optionLabelProp - 回填到选择框的 Option 的属性值，默认 children
 * @attr {string} placeholder - 选择框默认文本
 * @attr {'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight'} placement - 选择框弹出的位置，默认 bottomLeft
 * @attr {boolean} popupMatchSelectWidth - 下拉菜单和选择器是否同宽，默认 true
 * @attr {(originNode: ReactNode) => ReactNode} popupRender - 自定义下拉框内容
 * @attr {boolean} virtual - 设置 false 时关闭虚拟滚动，默认 true
 * @attr {object} fieldNames - 自定义节点 label、value、options、groupLabel 的字段
 * @attr {string} prefixCls - 样式类名前缀
 * @attr {string} className - 自定义类名
 * @attr {string} rootClassName - 根节点自定义类名
 * @attr {string} popupClassName - 下拉菜单的 className，已废弃，请使用 classNames.popup.root
 * @attr {string} dropdownClassName - 下拉菜单的 className，已废弃，请使用 classNames.popup.root
 * @attr {React.CSSProperties} dropdownStyle - 下拉菜单的 style，已废弃，请使用 styles.popup.root
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {object} classNames - 语义化 className 配置，支持对象或函数
 * @attr {object} styles - 语义化 style 配置，支持对象或函数
 * @attr {(props) => ReactNode} tagRender - 自定义 tag 内容 render，仅在 multiple 或 tags 时生效
 * @attr {(props: LabelInValueType) => ReactNode} labelRender - 自定义当前选中的 label 内容 render
 * @attr {string[] | ((input: string) => string[])} tokenSeparators - 自动分词的分隔符或自定义分词函数
 * @attr {function} optionRender - 自定义渲染下拉选项
 * @event {(value, option) => void} onChange - 选中 option 或 input 的 value 变化时触发
 * @event {(value: string | number | LabeledValue) => void} onSelect - 被选中时调用
 * @event {(value: string | number | LabeledValue) => void} onDeselect - 取消选中时调用，仅在 multiple 或 tags 模式下生效
 * @event {function} onClear - 清除内容时回调
 * @event {(visible: boolean) => void} onOpenChange - 展开下拉菜单的回调
 * @event {(event: FocusEvent) => void} onFocus - 获得焦点时回调
 * @event {function} onBlur - 失去焦点时回调
 * @event {(event: KeyboardEvent) => void} onInputKeyDown - 按键按下时回调
 * @event {(event: UIEvent) => void} onPopupScroll - 下拉列表滚动时的回调
 * @event {(value: string | number | LabeledValue) => void} onActive - 键盘和鼠标交互时触发
 * @event {(value: string) => void} onSearch - 文本框值变化时回调
 * @event {(open: boolean) => void} onDropdownVisibleChange - 展开下拉菜单的回调，已废弃，请使用 onOpenChange
 */
export interface SelectProps<
  ValueType = any,
  OptionType extends BaseOptionType | DefaultOptionType = DefaultOptionType,
> extends Omit<
    InternalSelectProps<ValueType, OptionType>,
    | 'mode'
    | 'getInputElement'
    | 'getRawInputElement'
    | 'backfill'
    | 'placement'
    | 'dropdownClassName'
    | 'dropdownStyle'
  > {
  placement?: SelectCommonPlacement;
  mode?: 'multiple' | 'tags';
  status?: InputStatus;
  /** @deprecated Please use `classNames.popup.root` instead */
  popupClassName?: string;
  /** @deprecated Please use `classNames.popup.root` instead */
  dropdownClassName?: string;
  /** @deprecated Please use `styles.popup` instead */
  dropdownStyle?: React.CSSProperties;
  /** @deprecated Please use `popupRender` instead */
  dropdownRender?: SelectProps['popupRender'];
  /** @deprecated Please use `onOpenChange` instead */
  onDropdownVisibleChange?: SelectProps['onPopupVisibleChange'];
  /** @deprecated Please use `popupMatchSelectWidth` instead */
  dropdownMatchSelectWidth?: boolean | number;
  popupMatchSelectWidth?: boolean | number;
  onOpenChange?: (visible: boolean) => void;
}

const SECRET_COMBOBOX_MODE_DO_NOT_USE = 'SECRET_COMBOBOX_MODE_DO_NOT_USE';

const InternalSelect = <
  ValueType = any,
  OptionType extends BaseOptionType | DefaultOptionType = DefaultOptionType,
>(
  props: SelectProps<ValueType, OptionType>,
  ref: React.Ref<BaseSelectRef>,
) => {
  const {
    prefixCls: customizePrefixCls,
    bordered,
    className,
    rootClassName,
    getPopupContainer,
    popupClassName,
    dropdownClassName,
    listHeight = 256,
    placement,
    listItemHeight: customListItemHeight,
    size: customizeSize,
    disabled: customDisabled,
    notFoundContent,
    status: customStatus,
    builtinPlacements,
    dropdownMatchSelectWidth,
    popupMatchSelectWidth,
    direction: propDirection,
    style,
    allowClear,
    variant: customizeVariant,
    popupStyle,
    dropdownStyle,
    transitionName,
    tagRender,
    maxCount,
    prefix,
    dropdownRender,
    /**
     * @since 5.25.0
     */
    popupRender,
    onDropdownVisibleChange,
    onOpenChange,
    styles,
    classNames,
    clearIcon,
    showSearch,
    ...rest
  } = props;

  const {
    getPopupContainer: getContextPopupContainer,
    getPrefixCls,
    renderEmpty,
    direction: contextDirection,
    virtual,
    popupMatchSelectWidth: contextPopupMatchSelectWidth,
    popupOverflow,
  } = React.useContext(ConfigContext);

  const {
    showSearch: contextShowSearch,
    allowClear: contextAllowClear,
    style: contextStyle,
    styles: contextStyles,
    className: contextClassName,
    classNames: contextClassNames,
    clearIcon: contextClearIcon,
    loadingIcon: contextLoadingIcon,
    menuItemSelectedIcon: contextMenuItemSelectedIcon,
    removeIcon: contextRemoveIcon,
    suffixIcon: contextSuffixIcon,
  } = useComponentConfig('select');

  const [, token] = useToken();

  const listItemHeight = customListItemHeight ?? token?.controlHeight;

  const prefixCls = getPrefixCls('select', customizePrefixCls);
  const rootPrefixCls = getPrefixCls();
  const direction = propDirection ?? contextDirection;

  const { compactSize, compactItemClassnames } = useCompactItemContext(prefixCls, direction);

  const [variant, enableVariantCls] = useVariants('select', customizeVariant, bordered);

  const rootCls = useCSSVarCls(prefixCls);
  const [hashId, cssVarCls] = useStyle(prefixCls, rootCls);

  const mode = React.useMemo(() => {
    const { mode: m } = props as InternalSelectProps<OptionType>;

    if (m === 'combobox') {
      return undefined;
    }

    if (m === SECRET_COMBOBOX_MODE_DO_NOT_USE) {
      return 'combobox';
    }

    return m;
  }, [props.mode]);

  const isMultiple = mode === 'multiple' || mode === 'tags';

  const showSuffixIcon = useShowArrow(props.suffixIcon, props.showArrow);

  const mergedPopupMatchSelectWidth =
    popupMatchSelectWidth ?? dropdownMatchSelectWidth ?? contextPopupMatchSelectWidth;

  const mergedPopupRender = usePopupRender(popupRender || dropdownRender);

  const mergedOnOpenChange = onOpenChange || onDropdownVisibleChange;

  // ===================== Form Status =====================
  const {
    status: contextStatus,
    hasFeedback,
    isFormItemInput,
    feedbackIcon,
  } = React.useContext(FormItemInputContext);
  const mergedStatus = getMergedStatus(contextStatus, customStatus);

  // ===================== Empty =====================
  let mergedNotFound: React.ReactNode;
  if (notFoundContent !== undefined) {
    mergedNotFound = notFoundContent;
  } else if (mode === 'combobox') {
    mergedNotFound = null;
  } else {
    mergedNotFound = renderEmpty?.('Select') || <DefaultRenderEmpty componentName="Select" />;
  }

  // ===================== Icons =====================
  const {
    suffixIcon,
    itemIcon,
    removeIcon,
    clearIcon: mergedClearIcon,
  } = useIcons({
    ...rest,
    multiple: isMultiple,
    hasFeedback,
    feedbackIcon,
    showSuffixIcon,
    prefixCls,
    componentName: 'Select',
    clearIcon,
    searchIcon: normalizeIcon(showSearch, 'searchIcon'),
    contextClearIcon,
    contextLoadingIcon,
    contextMenuItemSelectedIcon,
    contextRemoveIcon,
    contextSearchIcon: normalizeIcon(contextShowSearch, 'searchIcon'),
    contextSuffixIcon,
  });

  const finalAllowClear = allowClear ?? contextAllowClear;
  const mergedAllowClear =
    finalAllowClear === true ? { clearIcon: mergedClearIcon } : finalAllowClear;
  const mergedShowSearch = showSearch ?? contextShowSearch;

  const selectProps = omit(rest, ['suffixIcon', 'itemIcon' as any]);

  const mergedSize = useSize((ctx) => customizeSize ?? compactSize ?? ctx);

  // ===================== Disabled =====================
  const disabled = React.useContext(DisabledContext);
  const mergedDisabled = customDisabled ?? disabled;

  // ========== Merged Props for Semantic ==================
  const mergedProps: SelectProps<any, OptionType> = {
    ...props,
    variant,
    status: mergedStatus,
    disabled: mergedDisabled,
    size: mergedSize,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    SelectSemanticAllType['classNames'],
    SelectSemanticAllType['styles'],
    SelectProps
  >(
    [contextClassNames, classNames],
    [contextStyles, contextStyleRoot, styles, styleRoot],
    {
      props: mergedProps as unknown as SelectProps,
    },
    {
      popup: {
        _default: 'root',
      },
    },
  );

  const mergedPopupClassName = clsx(
    mergedClassNames.popup.root,
    popupClassName,
    dropdownClassName,
    {
      [`${prefixCls}-dropdown-${direction}`]: direction === 'rtl',
    },
    rootClassName,
    cssVarCls,
    rootCls,
    hashId,
  );

  const mergedPopupStyle: React.CSSProperties = {
    ...mergedStyles.popup?.root,
    ...(popupStyle ?? dropdownStyle),
  };

  const mergedClassName = clsx(
    {
      [`${prefixCls}-lg`]: mergedSize === 'large',
      [`${prefixCls}-sm`]: mergedSize === 'small',
      [`${prefixCls}-rtl`]: direction === 'rtl',
      [`${prefixCls}-${variant}`]: enableVariantCls,
      [`${prefixCls}-in-form-item`]: isFormItemInput,
    },
    getStatusClassNames(prefixCls, mergedStatus, hasFeedback),
    compactItemClassnames,
    contextClassName,
    className,
    mergedClassNames.root,
    rootClassName,
    cssVarCls,
    rootCls,
    hashId,
  );

  // ===================== Placement =====================
  const memoPlacement = React.useMemo<SelectCommonPlacement>(() => {
    if (placement !== undefined) {
      return placement;
    }
    return direction === 'rtl' ? 'bottomRight' : 'bottomLeft';
  }, [placement, direction]);

  // ====================== Warning ======================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Select');

    const deprecatedProps = {
      dropdownMatchSelectWidth: 'popupMatchSelectWidth',
      dropdownStyle: 'styles.popup.root',
      dropdownClassName: 'classNames.popup.root',
      popupClassName: 'classNames.popup.root',
      dropdownRender: 'popupRender',
      onDropdownVisibleChange: 'onOpenChange',
      bordered: 'variant',
    };

    Object.entries(deprecatedProps).forEach(([oldProp, newProp]) => {
      warning.deprecated(!(oldProp in props), oldProp, newProp);
    });

    warning(
      !('showArrow' in props),
      'deprecated',
      '`showArrow` is deprecated which will be removed in next major version. It will be a default behavior, you can hide it by setting `suffixIcon` to null.',
    );

    warning(
      !(typeof maxCount !== 'undefined' && !isMultiple),
      'usage',
      '`maxCount` only works with mode `multiple` or `tags`',
    );
  }

  // ====================== zIndex =========================
  const [zIndex] = useZIndex(
    'SelectLike',
    (mergedStyles.popup.root?.zIndex as number) ?? (mergedPopupStyle.zIndex as number),
  );

  // ====================== Render =======================
  return (
    <RcSelect<ValueType, OptionType>
      ref={ref}
      virtual={virtual}
      classNames={mergedClassNames}
      styles={mergedStyles}
      showSearch={mergedShowSearch}
      {...selectProps}
      style={mergedStyles.root}
      popupMatchSelectWidth={mergedPopupMatchSelectWidth}
      transitionName={getTransitionName(rootPrefixCls, 'slide-up', transitionName)}
      builtinPlacements={mergedBuiltinPlacements(builtinPlacements, popupOverflow)}
      listHeight={listHeight}
      listItemHeight={listItemHeight}
      mode={mode}
      prefixCls={prefixCls}
      placement={memoPlacement}
      direction={direction}
      prefix={prefix}
      suffixIcon={suffixIcon}
      menuItemSelectedIcon={itemIcon}
      removeIcon={removeIcon}
      allowClear={mergedAllowClear}
      notFoundContent={mergedNotFound}
      className={mergedClassName}
      getPopupContainer={getPopupContainer || getContextPopupContainer}
      popupClassName={mergedPopupClassName}
      disabled={mergedDisabled}
      popupStyle={{ ...mergedStyles.popup.root, ...mergedPopupStyle, zIndex }}
      maxCount={isMultiple ? maxCount : undefined}
      tagRender={isMultiple ? tagRender : undefined}
      popupRender={mergedPopupRender}
      onPopupVisibleChange={mergedOnOpenChange}
    />
  );
};

if (process.env.NODE_ENV !== 'production') {
  InternalSelect.displayName = 'Select';
}

const Select = React.forwardRef(InternalSelect) as unknown as (<
  ValueType = any,
  OptionType extends BaseOptionType | DefaultOptionType = DefaultOptionType,
>(
  props: React.PropsWithChildren<SelectProps<ValueType, OptionType>> &
    React.RefAttributes<BaseSelectRef>,
) => React.ReactElement) & {
  displayName?: string;
  SECRET_COMBOBOX_MODE_DO_NOT_USE: string;
  /** @deprecated Please use `options` instead. */
  Option: typeof Option;
  /** @deprecated Please use `options` instead. */
  OptGroup: typeof OptGroup;
  _InternalPanelDoNotUseOrYouWillBeFired: typeof PurePanel;
};

// We don't care debug panel
/* istanbul ignore next */
const PurePanel = genPurePanel(Select, 'popupAlign');

Select.SECRET_COMBOBOX_MODE_DO_NOT_USE = SECRET_COMBOBOX_MODE_DO_NOT_USE;
Select.Option = Option;
Select.OptGroup = OptGroup;
Select._InternalPanelDoNotUseOrYouWillBeFired = PurePanel;

if (process.env.NODE_ENV !== 'production') {
  Select.displayName = 'Select';
}

export default Select;
