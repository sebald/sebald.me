import { toHotspots } from '@/lib/hotspots';

export const discoveries = toHotspots(
  [
    {
      name: 'book exchange',
      remark:
        'Some people unwind with a murder mystery. I read about why large infrastructure projects go over budget.',
      at: [19, 106, 29, 38],
    },
    {
      name: 'stone bridge',
      remark:
        'My favourite kind of renovation is one where people can still cross the bridge.',
      at: [48, 90, 115, 32],
    },
    {
      name: 'bicycle',
      remark:
        'I do my best thinking with someone else. I suppose I should have bought a tandem.',
      at: [148, 122, 40, 37],
    },
    {
      name: 'toolbox',
      remark:
        "Code, design, architecture. They're all tools. I care about what we build with them.",
      at: [189, 138, 30, 21],
    },
    {
      name: 'Freiburger Münster',
      remark:
        "I work on a design system called Marigold. It's a relief to see another project that will never really be finished.",
      at: [283, 10, 29, 72],
    },
    {
      name: 'handheld console',
      remark: 'Sometimes I make games about the things that happen at work.',
      at: [355, 132, 18, 10],
    },
    {
      name: 'old workshop',
      remark:
        "Give me a product that's been around for twenty years and I'm happy. Especially if everyone else has given up on it.",
      at: [346, 75, 96, 32],
    },
  ],
  { width: 480, height: 160 },
);
