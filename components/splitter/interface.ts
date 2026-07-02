import type { Orientation } from '../_util/hooks';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import type { ShowCollapsibleIconMode } from './SplitBar';

export type SplitterSemanticType = {
  classNames?: {
    root?: string;
    panel?: string;
    dragger?: string | { default?: string; active?: string };
  };
  styles?: {
    root?: React.CSSProperties;
    panel?: React.CSSProperties;
    dragger?: { default?: React.CSSProperties; active?: React.CSSProperties };
  };
};

export type SplitterSemanticAllType = GenerateSemantic<SplitterSemanticType, SplitterProps>;

/**
 * @summary Splitter 分隔面板 - 自由切分指定区域，可水平或垂直分隔
 * @attr {Orientation} orientation - 布局方向，可选值为 horizontal / vertical，默认 horizontal
 * @attr {boolean} vertical - 是否垂直，与 orientation 同时存在时以 orientation 优先，默认 false
 * @attr {Orientation} layout - 布局方向，已废弃，请使用 orientation，默认 horizontal
 * @attr {boolean} lazy - 是否延迟渲染模式，默认 false
 * @attr {boolean} destroyOnHidden - 折叠时（size 为 0）销毁面板内容，默认 false
 * @attr {React.ReactNode} draggerIcon - 拖拽图标
 * @attr {{ motion?: boolean; icon?: { start?: ReactNode; end?: ReactNode } }} collapsible - 折叠配置，motion 是否开启动画，icon 自定义折叠图标
 * @attr {{ start?: ReactNode; end?: ReactNode }} collapsibleIcon - 折叠图标，已废弃，请使用 collapsible.icon
 * @attr {string} prefixCls - 样式类名前缀
 * @attr {string} className - 自定义类名
 * @attr {string} rootClassName - 根节点自定义类名
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {object} classNames - 语义化 className 配置，支持对象或函数
 * @attr {object} styles - 语义化 style 配置，支持对象或函数
 * @event {(index: number) => void} onDraggerDoubleClick - 双击拖拽条回调
 * @event {(sizes: number[]) => void} onResizeStart - 开始拖拽之前回调
 * @event {(sizes: number[]) => void} onResize - 面板大小变化回调
 * @event {(sizes: number[]) => void} onResizeEnd - 拖拽结束回调
 * @event {(collapsed: boolean[], sizes: number[]) => void} onCollapse - 展开-收起时回调
 */
export interface SplitterProps {
  prefixCls?: string;
  className?: string;
  classNames?: SplitterSemanticAllType['classNamesAndFn'];
  /**
   * Collapse configuration. Set `motion: true` to enable collapse animation (duration follows Component Token).
   */
  collapsible?: {
    motion?: boolean;
    icon?: {
      start?: React.ReactNode;
      end?: React.ReactNode;
    };
  };
  style?: React.CSSProperties;
  styles?: SplitterSemanticAllType['stylesAndFn'];
  rootClassName?: string;
  /**
   * @deprecated please use `orientation`
   * @default horizontal
   */
  layout?: Orientation;
  orientation?: Orientation;
  vertical?: boolean;
  destroyOnHidden?: boolean;
  draggerIcon?: React.ReactNode;
  /**
   * @deprecated please use `collapsible.icon`
   */
  collapsibleIcon?: {
    start?: React.ReactNode;
    end?: React.ReactNode;
  };
  onDraggerDoubleClick?: (index: number) => void;
  onResizeStart?: (sizes: number[]) => void;
  onResize?: (sizes: number[]) => void;
  onResizeEnd?: (sizes: number[]) => void;
  onCollapse?: (collapsed: boolean[], sizes: number[]) => void;
  lazy?: boolean;
}

export interface PanelProps {
  className?: string;
  style?: React.CSSProperties;
  min?: number | string;
  max?: number | string;
  size?: number | string;
  collapsible?:
    | boolean
    | { start?: boolean; end?: boolean; showCollapsibleIcon?: ShowCollapsibleIconMode };
  resizable?: boolean;
  defaultSize?: number | string;
  destroyOnHidden?: boolean;
}

// ================ inside ================

export interface InternalPanelProps extends PanelProps {
  className?: string;
  prefixCls?: string;
  supportMotion?: boolean;
}

export interface UseResizeProps extends Pick<SplitterProps, 'onResize'> {
  basicsState: number[];
  items: PanelProps[];
  panelsRef: React.RefObject<(HTMLDivElement | null)[]>;
  reverse: boolean;
  setBasicsState: React.Dispatch<React.SetStateAction<number[]>>;
}

export interface UseResize {
  setSize: (data: { size: number; index: number }[]) => void;
  setOffset: (offset: number, containerSize: number, index: number) => void;
}

export interface UseHandleProps
  extends Pick<SplitterProps, 'layout' | 'onResizeStart' | 'onResizeEnd'> {
  basicsState: number[];
  containerRef?: React.RefObject<HTMLDivElement | null>;
  setOffset: UseResize['setOffset'];
  setResizing: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface UseHandle {
  onStart: (x: number, y: number, index: number) => void;
}

export interface UseCollapsibleProps {
  basicsState: number[];
  collapsible?: PanelProps['collapsible'];
  index: number;
  reverse: boolean;
  setSize?: UseResize['setSize'];
}

export interface UseCollapsible {
  nextIcon: boolean;
  overlap: boolean;
  previousIcon: boolean;
  onFold: (type: 'previous' | 'next') => void;
  setOldBasics: () => void;
}
