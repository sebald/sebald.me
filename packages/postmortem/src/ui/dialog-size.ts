/**
 * A dialog as wide as its rows, for one whose rows are short: Blip UI's
 * takes 70% of the stage, which is the whole window here. The maximum is
 * for a question's text, which wraps into two lines or three. On the tall
 * stage it keeps the whole width
 */
export const HUGS_ROWS = 'w-fit not-tall:max-w-[calc(var(--px)*184)]';
