import * as React from 'react';
import type { BaseSelectRef } from '@rc-component/select';
import { omit, toArray } from '@rc-component/util';
import { clsx } from 'clsx';

import { useMergeSemantic } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import type { InputStatus } from '../_util/statusUtils';
import { devUseWarning } from '../_util/warning';
import type { ConfigConsumerProps } from '../config-provider';
import { ConfigContext } from '../config-provider';
import type {
  BaseOptionType,
  DefaultOptionType,
  InternalSelectProps,
  RefSelectProps,
  SearchConfig,
  SelectProps,
  SelectSemanticAllType,
} from '../select';
import Select from '../select';

export type AutoCompleteSemanticType = {
  classNames?: {
    root?: string;
    prefix?: string;
    input?: string;
    placeholder?: string;
    content?: string;
    popup?: NonNullable<SelectSemanticAllType['classNames']>['popup'];
  };
  styles?: {
    root?: React.CSSProperties;
    prefix?: React.CSSProperties;
    input?: React.CSSProperties;
    placeholder?: React.CSSProperties;
    content?: React.CSSProperties;
    popup?: NonNullable<SelectSemanticAllType['styles']>['popup'];
  };
};

const { Option } = Select;

export interface DataSourceItemObject {
  value: string;
  text: string;
}

export type DataSourceItemType = DataSourceItemObject | React.ReactNode;

export type AutoCompleteSemanticAllType = GenerateSemantic<
  AutoCompleteSemanticType,
  AutoCompleteProps
>;

/**
 * @summary AutoComplete 自动完成 - 输入框自动完成功能
 * @attr {DataSourceItemType[]} dataSource - 自动完成的数据源（已废弃，请使用 options）
 * @attr {InputStatus} status - 设置校验状态，可选 error / warning
 * @attr {string} popupClassName - 下拉菜单的 className 属性（已废弃，请使用 classNames.popup.root）
 * @attr {string} dropdownClassName - 下拉菜单的 className 属性（已废弃，请使用 classNames.popup.root）
 * @attr {boolean | number} dropdownMatchSelectWidth - 下拉菜单和输入框是否同宽（已废弃，请使用 popupMatchSelectWidth），默认 true
 * @attr {boolean | number} popupMatchSelectWidth - 下拉菜单和选择器同宽，默认 true
 * @attr {AutoCompleteSemanticAllType['classNamesAndFn']} classNames - 自定义组件内部各语义化结构的类名
 * @attr {AutoCompleteSemanticAllType['stylesAndFn']} styles - 自定义组件内部各语义化结构的内联样式
 * @attr {(menu: React.ReactElement) => React.ReactElement} dropdownRender - 自定义下拉框内容（已废弃，请使用 popupRender）
 * @attr {(menu: React.ReactElement) => React.ReactElement} popupRender - 自定义下拉框内容
 * @attr {React.CSSProperties} dropdownStyle - 下拉菜单的 style 属性（已废弃，请使用 styles.popup.root）
 * @attr {(visible: boolean) => void} onDropdownVisibleChange - 展开下拉菜单的回调（已废弃，请使用 onOpenChange）
 * @attr {boolean | Pick<SearchConfig<OptionType>, 'filterOption' | 'onSearch' | 'searchIcon'>} showSearch - 搜索配置，默认 true
 * @event {(visible: boolean) => void} onOpenChange - 展开下拉菜单的回调
 */
export interface AutoCompleteProps<
  ValueType = any,
  OptionType extends BaseOptionType | DefaultOptionType = DefaultOptionType,
> extends Omit<
    InternalSelectProps<ValueType, OptionType>,
    'loading' | 'mode' | 'optionLabelProp' | 'labelInValue' | 'styles' | 'classNames' | 'showSearch' | 'optionFilterProp' | 'filterSort'
  > {
  /** @deprecated Please use `options` instead */
  dataSource?: DataSourceItemType[];
  status?: InputStatus;
  /** @deprecated Please use `classNames.popup.root` instead */
  popupClassName?: string;
  /** @deprecated Please use `classNames.popup.root` instead */
  dropdownClassName?: string;
  /** @deprecated Please use `popupMatchSelectWidth` instead */
  dropdownMatchSelectWidth?: boolean | number;
  popupMatchSelectWidth?: boolean | number;
  classNames?: AutoCompleteSemanticAllType['classNamesAndFn'];
  styles?: AutoCompleteSemanticAllType['stylesAndFn'];
  /** @deprecated Please use `popupRender` instead */
  dropdownRender?: (menu: React.ReactElement) => React.ReactElement;
  popupRender?: (menu: React.ReactElement) => React.ReactElement;
  /** @deprecated Please use `styles.popup.root` instead */
  dropdownStyle?: React.CSSProperties;
  /** @deprecated Please use `onOpenChange` instead */
  onDropdownVisibleChange?: (visible: boolean) => void;
  onOpenChange?: (visible: boolean) => void;
  showSearch?: boolean | Pick<SearchConfig<OptionType> & { searchIcon?: React.ReactNode }, 'filterOption' | 'onSearch' | 'searchIcon'>;
}

function isSelectOptionOrSelectOptGroup(child: any): boolean {
  return child?.type && (child.type.isSelectOption || child.type.isSelectOptGroup);
}

const AutoComplete: React.ForwardRefRenderFunction<RefSelectProps, AutoCompleteProps> = (
  props,
  ref,
) => {
  const {
    prefixCls: customizePrefixCls,
    className,
    style,
    popupClassName,
    dropdownClassName,
    children,
    dataSource,
    rootClassName,
    dropdownStyle,
    dropdownRender,
    popupRender,
    onDropdownVisibleChange,
    onOpenChange,
    styles,
    classNames,
    popupMatchSelectWidth,
    dropdownMatchSelectWidth,
  } = props;
  const childNodes: React.ReactElement[] = toArray(children);

  const mergedPopupRender = popupRender || dropdownRender;
  const mergedOnOpenChange = onOpenChange || onDropdownVisibleChange;
  const mergedPopupMatchSelectWidth = popupMatchSelectWidth ?? dropdownMatchSelectWidth;

  // ============================= Input =============================
  let customizeInput: React.ReactElement | undefined;

  if (
    childNodes.length === 1 &&
    React.isValidElement(childNodes[0]) &&
    !isSelectOptionOrSelectOptGroup(childNodes[0])
  ) {
    [customizeInput] = childNodes;
  }

  const getInputElement = customizeInput ? (): React.ReactElement => customizeInput! : undefined;

  // ============================ Options ============================
  let optionChildren: React.ReactNode;

  // [Legacy] convert `children` or `dataSource` into option children
  if (childNodes.length && isSelectOptionOrSelectOptGroup(childNodes[0])) {
    optionChildren = children;
  } else {
    optionChildren = dataSource
      ? dataSource.map((item) => {
          if (React.isValidElement(item)) {
            return item;
          }
          switch (typeof item) {
            case 'string':
              return (
                <Option key={item} value={item}>
                  {item}
                </Option>
              );
            case 'object': {
              const { value: optionValue } = item as DataSourceItemObject;
              return (
                <Option key={optionValue} value={optionValue}>
                  {(item as DataSourceItemObject).text}
                </Option>
              );
            }
            default:
              return undefined;
          }
        })
      : [];
  }
  // ====================== Warning ======================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('AutoComplete');

    warning(
      !customizeInput || !('size' in props),
      'usage',
      'You need to control style self instead of setting `size` when using customize input.',
    );

    const deprecatedProps = {
      dropdownMatchSelectWidth: 'popupMatchSelectWidth',
      dropdownStyle: 'styles.popup.root',
      dropdownClassName: 'classNames.popup.root',
      popupClassName: 'classNames.popup.root',
      dropdownRender: 'popupRender',
      onDropdownVisibleChange: 'onOpenChange',
      dataSource: 'options',
    };

    Object.entries(deprecatedProps).forEach(([oldProp, newProp]) => {
      warning.deprecated(!(oldProp in props), oldProp, newProp);
    });
  }

  const { getPrefixCls } = React.useContext<ConfigConsumerProps>(ConfigContext);

  const prefixCls = getPrefixCls('select', customizePrefixCls);

  // =========== Merged Props for Semantic ===========
  const mergedProps: AutoCompleteProps = {
    ...props,
    popupRender: mergedPopupRender,
    onOpenChange: mergedOnOpenChange,
    popupMatchSelectWidth: mergedPopupMatchSelectWidth,
  };

  // ========================= Style ==========================
  const [mergedClassNames, mergedStyles] = useMergeSemantic(
    [classNames],
    [styles],
    {
      props: mergedProps,
    },
    {
      popup: {
        _default: 'root',
      },
    },
  );

  const finalClassNames = React.useMemo(
    () => ({
      root: clsx(`${prefixCls}-auto-complete`, className, rootClassName, mergedClassNames.root, {
        [`${prefixCls}-customize`]: customizeInput,
      }),
      prefix: mergedClassNames.prefix,
      input: mergedClassNames.input,
      placeholder: mergedClassNames.placeholder,
      content: mergedClassNames.content,
      popup: {
        root: clsx(popupClassName, dropdownClassName, mergedClassNames.popup.root),
        list: mergedClassNames.popup.list,
        listItem: mergedClassNames.popup.listItem,
      },
    }),
    [prefixCls, className, rootClassName, mergedClassNames, popupClassName, dropdownClassName],
  );

  const finalStyles = React.useMemo(
    () => ({
      root: { ...mergedStyles.root, ...style },
      input: mergedStyles.input,
      prefix: mergedStyles.prefix,
      placeholder: mergedStyles.placeholder,
      content: mergedStyles.content,
      popup: {
        root: { ...dropdownStyle, ...mergedStyles.popup.root },
        list: mergedStyles.popup.list,
        listItem: mergedStyles.popup.listItem,
      },
    }),
    [mergedStyles, style, dropdownStyle],
  );

  return (
    <Select
      ref={ref}
      suffixIcon={null}
      {...omit(props, ['dataSource', 'dropdownClassName', 'popupClassName'])}
      prefixCls={prefixCls}
      classNames={finalClassNames}
      styles={finalStyles}
      mode={Select.SECRET_COMBOBOX_MODE_DO_NOT_USE as SelectProps['mode']}
      popupRender={mergedPopupRender}
      onPopupVisibleChange={mergedOnOpenChange}
      popupMatchSelectWidth={mergedPopupMatchSelectWidth}
      {...{
        // Internal api
        getInputElement,
      }}
    >
      {optionChildren}
    </Select>
  );
};

const RefAutoComplete = React.forwardRef<RefSelectProps, AutoCompleteProps>(
  AutoComplete,
) as unknown as (<
  ValueType = any,
  OptionType extends BaseOptionType | DefaultOptionType = DefaultOptionType,
>(
  props: React.PropsWithChildren<AutoCompleteProps<ValueType, OptionType>> &
    React.RefAttributes<BaseSelectRef>,
) => React.ReactElement) & {
  displayName?: string;
};

if (process.env.NODE_ENV !== 'production') {
  RefAutoComplete.displayName = 'AutoComplete';
}

export default RefAutoComplete;
