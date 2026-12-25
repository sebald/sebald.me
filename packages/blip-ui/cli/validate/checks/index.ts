import type { Check } from '../check.ts';
import bitmapTextInWindow from './bitmap-text-in-window.ts';
import buttonInActions from './button-in-actions.ts';
import colourFromTokens from './colour-from-tokens.ts';
import colourNamedVariant from './colour-named-variant.ts';
import controlsButtonLabel from './controls-button-label.ts';
import controlsInStage from './controls-in-stage.ts';
import cursorRoles from './cursor-roles.ts';
import dialogTabs from './dialog-tabs.ts';
import dialogTitle from './dialog-title.ts';
import disabledItemNote from './disabled-item-note.ts';
import disabledNotOpacity from './disabled-not-opacity.ts';
import emptyList from './empty-list.ts';
import fontFromToken from './font-from-token.ts';
import formBackButton from './form-back-button.ts';
import glidingArt from './gliding-art.ts';
import importNotExported from './import-not-exported.ts';
import layerTokens from './layer-tokens.ts';
import lengthInStagePixels from './length-in-stage-pixels.ts';
import lengthUnitRole from './length-unit-role.ts';
import menuAccent from './menu-accent.ts';
import menuBackItem from './menu-back-item.ts';
import meterLabel from './meter-label.ts';
import meterMax from './meter-max.ts';
import meterWholeValue from './meter-whole-value.ts';
import motionReduceGuard from './motion-reduce-guard.ts';
import namesThePlace from './names-the-place.ts';
import noOwnAriaLive from './no-own-aria-live.ts';
import noOwnArrowKeys from './no-own-arrow-keys.ts';
import noOwnButton from './no-own-button.ts';
import noOwnInput from './no-own-input.ts';
import noOwnKeyListener from './no-own-key-listener.ts';
import noSlantedClip from './no-slanted-clip.ts';
import onePrimaryButton from './one-primary-button.ts';
import pickerNamedByTitle from './picker-named-by-title.ts';
import settingNotAlone from './setting-not-alone.ts';
import settingValues from './setting-values.ts';
import spacingFromRoles from './spacing-from-roles.ts';
import spacingThemeInCalc from './spacing-theme-in-calc.ts';
import speechBubbleControls from './speech-bubble-controls.ts';
import stageNoFixed from './stage-no-fixed.ts';
import stampLetters from './stamp-letters.ts';
import tabPanelValue from './tab-panel-value.ts';
import tabUntouched from './tab-untouched.ts';
import tablistLabel from './tablist-label.ts';
import textOwnColour from './text-own-colour.ts';
import textOwnWeight from './text-own-weight.ts';
import textSizeScale from './text-size-scale.ts';
import timeReadout from './time-readout.ts';
import transitionCurve from './transition-curve.ts';
import transitionDuration from './transition-duration.ts';
import transitionProperties from './transition-properties.ts';
import unknownProp from './unknown-prop.ts';
import valueOutsideValues from './value-outside-values.ts';
import wayBackInWords from './way-back-in-words.ts';
import wayBackPlain from './way-back-plain.ts';
import wholeStagePixels from './whole-stage-pixels.ts';
import windowLegend from './window-legend.ts';
import windowMenuOrForm from './window-menu-or-form.ts';
import windowNested from './window-nested.ts';

export const CHECKS: readonly Check[] = [
  bitmapTextInWindow,
  buttonInActions,
  colourFromTokens,
  fontFromToken,
  colourNamedVariant,
  controlsButtonLabel,
  controlsInStage,
  cursorRoles,
  dialogTabs,
  dialogTitle,
  disabledItemNote,
  disabledNotOpacity,
  emptyList,
  formBackButton,
  glidingArt,
  importNotExported,
  layerTokens,
  lengthInStagePixels,
  lengthUnitRole,
  menuAccent,
  menuBackItem,
  meterLabel,
  meterMax,
  meterWholeValue,
  motionReduceGuard,
  namesThePlace,
  noOwnAriaLive,
  noOwnArrowKeys,
  noOwnButton,
  noOwnInput,
  noOwnKeyListener,
  noSlantedClip,
  onePrimaryButton,
  pickerNamedByTitle,
  settingNotAlone,
  settingValues,
  spacingFromRoles,
  spacingThemeInCalc,
  speechBubbleControls,
  stageNoFixed,
  stampLetters,
  tabPanelValue,
  tabUntouched,
  tablistLabel,
  textOwnColour,
  textOwnWeight,
  textSizeScale,
  timeReadout,
  transitionCurve,
  transitionDuration,
  transitionProperties,
  unknownProp,
  valueOutsideValues,
  wholeStagePixels,
  windowLegend,
  wayBackInWords,
  wayBackPlain,
  windowMenuOrForm,
  windowNested,
];
