import * as React from 'react';
import type { PickerRef } from '@rc-component/picker';
import type { Dayjs } from 'dayjs';

import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import genPurePanel from '../_util/PurePanel';
import type { InputStatus } from '../_util/statusUtils';
import type { AnyObject } from '../_util/type';
import { devUseWarning } from '../_util/warning';
import DatePicker from '../date-picker';
import type {
  GenericTimePickerProps,
  PickerPropsWithMultiple,
  RangePickerProps,
} from '../date-picker/generatePicker/interface';
import useMergedPickerSemantic from '../date-picker/hooks/useMergedPickerSemantic';
import useVariant from '../form/hooks/useVariants';

export type TimePickerSemanticType = {
  classNames?: {
    root?: string;
    prefix?: string;
    input?: string;
    suffix?: string;
    popup?:
      | string
      | {
          root?: string;
          content?: string;
          item?: string;
          footer?: string;
          container?: string;
        };
  };
  styles?: {
    root?: React.CSSProperties;
    prefix?: React.CSSProperties;
    input?: React.CSSProperties;
    suffix?: React.CSSProperties;
    popup?: {
      root?: React.CSSProperties;
      content?: React.CSSProperties;
      item?: React.CSSProperties;
      footer?: React.CSSProperties;
      container?: React.CSSProperties;
    };
  };
};

export type TimePickerSemanticAllType = GenerateSemantic<TimePickerSemanticType, TimePickerProps>;

export type PickerTimeProps<DateType extends AnyObject> = PickerPropsWithMultiple<
  DateType,
  GenericTimePickerProps<DateType>
>;

export type RangePickerTimeProps<DateType extends AnyObject> = Omit<
  RangePickerProps<DateType>,
  'showTime' | 'picker'
>;

const { TimePicker: InternalTimePicker, RangePicker: InternalRangePicker } = DatePicker;

export interface TimePickerLocale {
  placeholder?: string;
  rangePlaceholder?: [string, string];
}

export interface TimeRangePickerProps extends Omit<RangePickerTimeProps<Dayjs>, 'picker'> {
  /** @deprecated Please use `classNames.popup` instead */
  popupClassName?: string;
  /** @deprecated Please use `styles.popup` instead */
  popupStyle?: React.CSSProperties;
}

const RangePicker = React.forwardRef<PickerRef, TimeRangePickerProps>((props, ref) => (
  <InternalRangePicker {...props} picker="time" mode={undefined} ref={ref} />
));

/**
 * @summary TimePicker 时间选择框 - 输入或选择时间的控件
 * @attr {boolean | { clearIcon?: ReactNode }} allowClear - 自定义清除按钮，默认 true
 * @attr {() => React.ReactNode} addon - TimePicker 面板底部的附加内容渲染函数，已废弃，请使用 renderExtraFooter 替代
 * @attr {(current: number, info: { originNode: React.ReactNode, today: dayjs, range?: 'start' | 'end', subType: 'hour' | 'minute' | 'second' | 'meridiem' }) => React.ReactNode} cellRender - 自定义单元格的内容
 * @attr {boolean} changeOnScroll - 在滚动时改变选择值，默认 false
 * @attr {object} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {dayjs} defaultValue - 默认时间
 * @attr {boolean} disabled - 禁用全部操作，默认 false
 * @attr {DisabledTime} disabledTime - 不可选择的时间
 * @attr {string} format - 展示的时间格式，默认 HH:mm:ss
 * @attr {function} getPopupContainer - 定义浮层的容器，默认为 body 上新建 div
 * @attr {boolean} hideDisabledOptions - 隐藏禁止选择的选项，默认 false
 * @attr {number} hourStep - 小时选项间隔，默认 1
 * @attr {boolean} inputReadOnly - 设置输入框为只读（避免在移动设备上打开虚拟键盘），默认 false
 * @attr {number} minuteStep - 分钟选项间隔，默认 1
 * @attr {boolean} needConfirm - 是否需要确认按钮，为 false 时失去焦点即代表选择
 * @attr {boolean} open - 面板是否打开，默认 false
 * @attr {string | [string, string]} placeholder - 没有值的时候显示的内容，默认 请选择时间
 * @attr {'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight'} placement - 选择框弹出的位置，默认 bottomLeft
 * @attr {string} popupClassName - 弹出层类名，已废弃，请使用 classNames.popup 替换
 * @attr {React.CSSProperties} popupStyle - 弹出层样式对象，已废弃，请使用 styles.popup 替换
 * @attr {React.ReactNode} prefix - 自定义前缀
 * @attr {false | 'hover'} previewValue - 当用户选择时间悬停选项时输入字段的值临时更改，默认 hover
 * @attr {() => React.ReactNode} renderExtraFooter - 选择框底部显示自定义的内容
 * @attr {number} secondStep - 秒选项间隔，默认 1
 * @attr {boolean} showNow - 面板是否显示 此刻 按钮
 * @attr {'large' | 'medium' | 'small'} size - 输入框大小
 * @attr {'error' | 'warning'} status - 设置校验状态
 * @attr {object} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 * @attr {React.ReactNode} suffixIcon - 自定义的选择框后缀图标
 * @attr {boolean} use12Hours - 使用 12 小时制，为 true 时 format 默认为 h:mm:ss a，默认 false
 * @attr {dayjs} value - 当前时间
 * @attr {'outlined' | 'borderless' | 'filled' | 'underlined'} variant - 形态变体，默认 outlined
 * @attr {string} rootClassName - 根节点自定义类名
 * @attr {InputStatus} status - 设置校验状态，可选值为 error / warning
 * @event {function} onCalendarChange - 待选日期发生变化的回调
 * @event {(time: dayjs, timeString: string) => void} onChange - 时间发生变化的回调
 * @event {() => void} onClear - 点击清除按钮时的回调
 * @event {(open: boolean) => void} onOpenChange - 面板打开/关闭时的回调
 */
export interface TimePickerProps
  extends Omit<PickerTimeProps<Dayjs>, 'picker' | 'classNames' | 'styles'> {
  addon?: () => React.ReactNode;
  status?: InputStatus;
  /** @deprecated Please use `classNames.popup` instead */
  popupClassName?: string;
  /** @deprecated Please use `styles.popup` instead */
  popupStyle?: React.CSSProperties;
  rootClassName?: string;

  classNames?: TimePickerSemanticAllType['classNamesAndFn'];
  styles?: TimePickerSemanticAllType['stylesAndFn'];
}

const TimePicker = React.forwardRef<PickerRef, TimePickerProps>((props, ref) => {
  const {
    addon,
    renderExtraFooter,
    variant,
    bordered,
    classNames,
    styles,
    popupClassName,
    popupStyle,
    ...restProps
  } = props;
  // ====================== Warning =======================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('TimePicker');

    warning.deprecated(!addon, 'addon', 'renderExtraFooter');
  }

  const [mergedVariant] = useVariant('timePicker', variant, bordered);

  const internalRenderExtraFooter = React.useMemo<TimePickerProps['renderExtraFooter']>(() => {
    if (renderExtraFooter) {
      return renderExtraFooter;
    }

    if (addon) {
      return addon;
    }
    return undefined;
  }, [addon, renderExtraFooter]);
  // =========== Merged Props for Semantic ===========
  const mergedProps: TimePickerProps = {
    ...props,
    variant: mergedVariant,
  };
  // =========== Merged Semantic ===========
  const [mergedClassNames, mergedStyles] = useMergedPickerSemantic(
    'timePicker',
    classNames,
    styles,
    popupClassName,
    popupStyle,
    mergedProps,
  ) as [
    NonNullable<TimePickerSemanticAllType['classNames']>,
    NonNullable<TimePickerSemanticAllType['styles']>,
  ];

  return (
    <InternalTimePicker
      {...restProps}
      mode={undefined}
      ref={ref}
      renderExtraFooter={internalRenderExtraFooter}
      variant={mergedVariant}
      classNames={mergedClassNames}
      styles={mergedStyles}
    />
  );
});

if (process.env.NODE_ENV !== 'production') {
  TimePicker.displayName = 'TimePicker';
}

// We don't care debug panel
/* istanbul ignore next */
const PurePanel = genPurePanel(TimePicker, 'popupAlign', undefined, 'picker');
(TimePicker as MergedTimePicker)._InternalPanelDoNotUseOrYouWillBeFired = PurePanel;

type MergedTimePicker = typeof TimePicker & {
  RangePicker: typeof RangePicker;
  _InternalPanelDoNotUseOrYouWillBeFired: typeof PurePanel;
};

(TimePicker as MergedTimePicker).RangePicker = RangePicker;
(TimePicker as MergedTimePicker)._InternalPanelDoNotUseOrYouWillBeFired = PurePanel;

export default TimePicker as MergedTimePicker;
