export const LOCALE = 'en-US';

const formatter = new Intl.NumberFormat(LOCALE);

export const formatNumber = (value: number) => formatter.format(value);

const say = (label: string, value: number, max?: number) =>
  max === undefined
    ? `${label} ${formatNumber(value)}`
    : `${label} ${formatNumber(value)} of ${formatNumber(max)}`;

export const announcement = ({
  previous,
  value,
  max,
  label,
}: {
  previous: number | undefined;
  value: number;
  max?: number;
  label: string;
}): string | null =>
  previous === undefined || Object.is(previous, value)
    ? null
    : say(label.trim(), value, max);
