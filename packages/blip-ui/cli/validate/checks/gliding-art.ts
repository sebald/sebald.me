import { glidingArt } from '../../../src/foundations/motion.ts';
import type { Check, Fault } from '../check.ts';
import { classFaults, styleFaults } from '../helpers.ts';

const glides = (animation: string) =>
  animation !== 'none' && !/steps\(/.test(animation);

/** F-MOTION-1: art moved by a gliding animation instead of `steps()` */
export default {
  name: 'gliding-art',
  run: context => [
    ...classFaults(
      context,
      (_, utility) =>
        utility.startsWith('animate-[') && glides(utility.replaceAll('_', ' ')),
      token =>
        `${token} glides: art moves like a sprite, by keyframes in steps() (an animate-bui-* or steps(n) of your own).`,
    ),
    ...styleFaults(
      context,
      (key, value) =>
        /^animation(?:TimingFunction)?$/.test(key) &&
        typeof value === 'string' &&
        glides(value),
      (key, value) =>
        `${key}: '${value}' glides: art moves like a sprite, by keyframes in steps().`,
    ),
    // `--animate-*` written in a string (a <style> or a theme of its own)
    ...context.strings.flatMap(({ value, node }): Fault[] =>
      glidingArt(value).map(name => ({
        anchor: node,
        message: `--animate-${name} glides: art moves like a sprite, by keyframes in steps().`,
        tag: 'style',
      })),
    ),
  ],
} satisfies Check;
