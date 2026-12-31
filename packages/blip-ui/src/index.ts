export {
  type Font,
  type Glyph,
  glyphOf,
  lit,
  supported,
} from './foundations/bitmap';
export { CORNERS, rounded } from './foundations/corners';
export {
  type DitherRow,
  ditherBackground,
  ditherRows,
  edgeMask,
  endMask,
  fadeMask,
} from './foundations/dither';
export {
  MOTION_EASE,
  MOTION_MS,
  glidingArt,
  transitionFaults,
} from './foundations/motion';
export {
  DOT,
  FLOOR,
  SPACING,
  type SpacingRole,
  UNIT,
  px,
} from './foundations/pixel';
export {
  BACKING,
  MAX_CROP,
  MIN_SCALE,
  NATIVE,
  type Native,
  TALL_MIN_SCALE,
  backingFor,
  crisp,
  crispScale,
  fitFor,
  grownFor,
  minScaleFor,
  fontSizeFor,
  scaleFor,
  tallFor,
} from './foundations/scale';

export { Announcer, useAnnounce } from './providers/announcer';
export {
  type Feedback,
  type FeedbackEvent,
  useFeedback,
} from './providers/feedback';
export {
  type Sound,
  type SoundOverrides,
  SoundProvider,
  type SoundProviderProps,
  useSound,
} from './providers/sound';
export {
  type ChipNote,
  type Duck,
  type Effect,
  LILT,
  type Voice,
} from './sound/effect';
export { type MusicOptions } from './sound/engine';
export {
  type BarChord,
  CHIP,
  PATTERNS,
  type Pattern,
  type Piece,
  STEPS_PER_BAR,
  type Track,
  chordOf,
  compile,
  fitsChip,
  hz,
  lineSteps,
  midiOf,
  parseLine,
} from './sound/notes';
export { type SoundSettings } from './sound/settings';
export {
  DEFAULT_PIXELS,
  Pixels,
  PixelsContext,
  type PixelsProps,
  type PixelsValue,
  usePixels,
} from './providers/pixels';

export {
  canFullscreen,
  fullscreenFits,
  isFullscreen,
  toggleFullscreen,
  useFullscreen,
} from './hooks/fullscreen';
export { TICK_MS, useClock } from './hooks/use-clock';
export {
  prefersReducedMotion,
  useReducedMotion,
} from './hooks/use-reduced-motion';
export { type InputKind, useInputKind } from './hooks/use-input-kind';
export {
  KeyLayerContext,
  useKeydown,
  useKeyLayer,
  useOnTop,
} from './hooks/key-layer';
export { useAnyKey } from './hooks/use-any-key';
export { useIdle } from './hooks/use-idle';
export { useKeys } from './hooks/use-keys';
export {
  type TimeReadout,
  type TimeReadoutOptions,
  useTimeReadout,
} from './hooks/use-time-readout';
export { type Scroll, overflows, useScroll } from './hooks/use-scroll';

export {
  BitmapText,
  type BitmapTextProps,
} from './components/bitmap-text/bitmap-text';
export {
  BITMAP_GLYPHS,
  type BitmapColours,
  type BitmapLayout,
  type BitmapPart,
  type BitmapRect,
  bitmapTextLayout,
  bitmapTextSize,
  drawBitmapText,
} from './components/bitmap-text/bitmap-text.layout';
export { Line, type LineProps } from './components/line/line';
export {
  Typewriter,
  type TypewriterProps,
} from './components/typewriter/typewriter';
export {
  SpeechBubble,
  type SpeechBubbleProps,
  TAIL_REACH,
} from './components/speech-bubble/speech-bubble';
export { STAMP_GLYPHS } from './components/stamp/stamp.font';
export { Stamp, type StampProps, stampSize } from './components/stamp/stamp';
export {
  NamedPortrait,
  type NamedPortraitProps,
  Portrait,
  PortraitFallback,
  type PortraitFallbackProps,
  PortraitImage,
  type PortraitImageProps,
  PortraitList,
  type PortraitListProps,
  type PortraitProps,
} from './components/portrait/portrait';
export {
  Face,
  FaceInfo,
  type FaceInfoProps,
  FaceMark,
  type FaceMarkProps,
  FaceName,
  type FaceNameProps,
  type FaceProps,
  Faces,
  type FacesProps,
} from './components/faces/faces';
export { FULL_WEEK } from './components/loading/full-week';
export { Loading, type LoadingProps } from './components/loading/loading';
export {
  type LoadingPicture,
  type PlacedShape,
  type Shape,
  boxPath,
} from './components/loading/picture';
export { Button, type ButtonProps } from './components/button/button';
export {
  Ledger,
  type LedgerProps,
  LedgerRow,
  type LedgerRowProps,
} from './components/ledger/ledger';
export { Meter, type MeterProps } from './components/meter/meter';
export { Empty, type EmptyProps } from './components/empty/empty';
export {
  Notification,
  type NotificationProps,
  NotificationProvider,
  type NotificationProviderProps,
  type NotifyOptions,
  useNotificationShown,
  useNotify,
} from './components/notification/notification';
export { Readout, type ReadoutProps } from './components/readout/readout';
export { Timer, TIMER_SIZE, type TimerProps } from './components/timer/timer';
export { Controls, type ControlsProps } from './components/controls/controls';
export {
  ControlsButton,
  type ControlsButtonProps,
} from './components/controls/controls-button';
export {
  IconButton,
  type IconButtonProps,
  IconToggle,
  type IconToggleProps,
} from './components/icon-button/icon-button';
export { ICONS, type IconName } from './components/pixel-icon/icons';
export {
  PixelIcon,
  type PixelIconProps,
} from './components/pixel-icon/pixel-icon';
export { Screen, type ScreenProps } from './components/screen/screen';
export { Stage, type StageProps, TALL_BAR } from './components/stage/stage';
export { useScale } from './components/stage/use-scale';
export { Confirm, type ConfirmProps } from './components/confirm/confirm';
export {
  Dialog,
  type DialogProps,
  TabsDialog,
  type TabsDialogProps,
} from './components/dialog/dialog';
export {
  Actions,
  Content,
  type PartProps,
  PartsContext,
  type PartsValue,
  Title,
} from './components/parts/parts';
export {
  Picker,
  PickerGroup,
  PickerItem,
  PickerItemDetail,
  PickerItemField,
  type PickerItemPartProps,
  PickerItemValue,
  type PickerItemValueProps,
  type PickerItemFieldProps,
  type PickerGroupProps,
  type PickerItemProps,
  type PickerProps,
  PickerSetting,
  type PickerSettingProps,
  PickerWindow,
  type PickerWindowProps,
  ScrollRail,
} from './components/picker/picker';
export {
  Setting,
  type SettingProps,
  Step,
  type StepProps,
} from './components/setting/setting';
export {
  Stepper,
  StepperControl,
  type StepperControlProps,
  type StepperProps,
} from './components/stepper/stepper';
export {
  Tab,
  TabList,
  type TabListProps,
  TabPanel,
  type TabPanelProps,
  type TabProps,
  Tabs,
  type TabsProps,
} from './components/tabs/tabs';
export { Tag, type TagProps } from './components/tag/tag';
export {
  Nameplate,
  NameplateInfo,
  type NameplateInfoProps,
  type NameplateProps,
  type NameplateSizeOptions,
  nameplateSize,
} from './components/nameplate/nameplate';
export { KeyCap, type KeyCapProps } from './components/key-cap/key-cap';
export {
  Grid,
  GridCell,
  type GridCellProps,
  type GridPosition,
  type GridProps,
} from './components/grid/grid';
export {
  ActionBar,
  ActionBarButton,
  type ActionBarButtonProps,
  ActionBarGroup,
  type ActionBarGroupProps,
  ActionBarMenu,
  type ActionBarMenuProps,
  ActionBarPrimary,
  type ActionBarPrimaryProps,
  type ActionBarProps,
  ActionBarToggle,
  type ActionBarToggleProps,
} from './components/action-bar/action-bar';
export {
  MenuDivider,
  type MenuDividerProps,
  MenuItem,
  type MenuItemProps,
  MenuSwitch,
  type MenuSwitchProps,
} from './components/menu/menu';
export {
  Form,
  FormError,
  type FormErrorProps,
  type FormProps,
} from './components/form/form';
export {
  FormPage,
  FormPages,
  type FormPageProps,
  type FormPagesProps,
} from './components/form-pages/form-pages';
export { focusPart } from './utils/stops';
export {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  type FieldPartProps,
  type FieldProps,
} from './components/field/field';
export {
  TextField,
  type TextFieldProps,
  TextInput,
  type TextInputProps,
} from './components/text-field/text-field';
export {
  Heading,
  type HeadingProps,
  ScreenTitle,
  type ScreenTitleProps,
  Text,
  type TextProps,
} from './components/text/text';
export {
  Legend,
  type LegendProps,
  Window,
  type WindowProps,
} from './components/window/window';
export {
  openWindow,
  type OpenWindowOptions,
  type WindowOpening,
} from './components/window/open-window';

export { cn, cva, type VariantProps } from './utils/styles';
