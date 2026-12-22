/**
 * The X of the player's notes, one letter per art pixel: cream enamel, lit
 * from the upper left like the furniture, with a small shadow. The outline
 * is closed at every step, or the X gets lost on the light kitchen floor
 */
export const CROSS = {
  colours: {
    o: '#33231f',
    w: '#ffffff',
    c: '#f8f1e0',
    m: '#e2d3b8',
    s: '#d3c0a4',
    '~': '#261c425f',
  },
  /** 20 by 20 without its shadow */
  alone: [
    'ooooo          ooooo ',
    'owwmoo        oowwmo ',
    'owccmoo      oowccmo~',
    'oscccmoo    oowcccso~',
    'ooscccmoo  oowcccsoo~',
    ' ooscccmoooowcccsoo~~',
    ' ~ooscccmoowcccsoo~~~',
    '  ~ooscccwwcccsoo~~~ ',
    '   ~oosccccccsoo~~~  ',
    '    ~oowccccmoo~~~   ',
    '     oowccccmoo~~    ',
    '    oowccccccmoo     ',
    '   oowcccsscccmoo    ',
    '  oowcccsooscccmoo   ',
    ' oowcccsooooscccmoo  ',
    'oowcccsoo~~ooscccmoo ',
    'owcccsoo~~~~ooscccmo ',
    'owccsoo~~~  ~oosccmo~',
    'osssoo~~~    ~oossso~',
    'ooooo~~~      ~ooooo~',
    ' ~~~~~~        ~~~~~~',
    ' ~~~~~          ~~~~~',
  ],
  /** As large as a face, 14 by 14 without its shadow */
  beside: [
    'oooo      oooo ',
    'owmoo    oowmo~',
    'oscmoo  oowcso~',
    'ooscmoooowcsoo~',
    ' ooscmoowcsoo~~',
    '  ooscwwcsoo~~ ',
    '   oowccmoo~~  ',
    '   oowccmoo~   ',
    '  oowcsscmoo   ',
    ' oowcsooscmoo  ',
    'oowcsooooscmoo ',
    'owcsoo~~ooscmo~',
    'ossoo~~  oosso~',
    'oooo~~    oooo~',
    ' ~~~~      ~~~~',
  ],
} as const;
