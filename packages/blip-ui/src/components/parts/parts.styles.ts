import { cva } from '../../utils/styles';
import { text } from '../text/text.styles';

export const rows = [
  '*:col-span-full *:data-[slot=empty]:*:col-span-full',
  '*:data-[slot=field]:ml-cursor-column *:data-[slot=readout]:ml-cursor-column *:data-[slot=ledger]:ml-cursor-column *:data-[slot=meter]:ml-cursor-column',
  'not-tall:*:data-[slot=readout]:grid not-tall:*:data-[slot=readout]:grid-cols-subgrid',
  'tall:*:data-[slot=readout]:flex tall:*:data-[slot=readout]:justify-between',
  'not-tall:*:data-[slot=field]:grid-cols-subgrid',
  "not-tall:*:data-[slot=field]:[grid-template-areas:'label_control_control'_'label_description_count'_'label_error_count'_'label_._.']",
  'not-tall:*:data-[slot=field]:grid-rows-[auto_auto_auto_minmax(0,1fr)]',
  'not-tall:*:data-[slot=field]:*:data-[slot=field-label]:mb-0',
  '*:data-[slot=actions]:has-[>[data-slot=button]]:not-first:mt-regular',
];

export const stepperRows = [
  'tall:[&:is([data-slot=content]:has([data-slot=stepper]),[data-slot=content]:has([data-slot=stepper])_*)]:*:data-[slot=field]:has-[>[data-slot=stepper]]:grid-cols-subgrid',
  "tall:[&:is([data-slot=content]:has([data-slot=stepper]),[data-slot=content]:has([data-slot=stepper])_*)]:*:data-[slot=field]:has-[>[data-slot=stepper]]:[grid-template-areas:'label_control_control'_'label_description_count'_'label_error_count'_'label_._.']",
  'tall:[&:is([data-slot=content]:has([data-slot=stepper]),[data-slot=content]:has([data-slot=stepper])_*)]:*:data-[slot=field]:has-[>[data-slot=stepper]]:grid-rows-[auto_auto_auto_minmax(0,1fr)]',
];
export const stepperColumns =
  'tall:[&:is([data-slot=content]:has([data-slot=stepper]),[data-slot=content]:has([data-slot=stepper])_*)]:grid-cols-subgrid';

export const parts = {
  title: cva({
    base: [text.heading(), '*:data-[slot=tag]:ml-related'],
  }),
  content: cva({
    base: [
      'm-0 grid gap-regular not-tall:grid-cols-[max-content_minmax(0,1fr)_max-content] not-tall:self-start',
      'tall:has-[[data-slot=stepper]]:grid-cols-[max-content_minmax(0,1fr)_max-content]',
      ...stepperRows,
      ...rows,
    ],
  }),
  actions: cva({
    base: [
      'flex flex-wrap items-center gap-x-cursor-apart gap-y-regular',
      'has-[>[data-slot=picker]]:min-h-0 has-[>[data-slot=picker]]:flex-col has-[>[data-slot=picker]]:items-start tall:*:data-[slot=picker]:self-stretch',
      'has-[>[data-slot=empty]]:flex-col has-[>[data-slot=empty]]:items-start tall:*:data-[slot=empty]:*:data-[slot=picker]:self-stretch',
      'has-[>[data-positioned]]:flex-1 *:data-positioned:flex-1 *:data-positioned:self-stretch',
      'has-[>[data-slot=button]]:pl-cursor-column',
    ],
  }),
};
