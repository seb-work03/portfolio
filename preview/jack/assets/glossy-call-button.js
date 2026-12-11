// Adapted from the supplied Cue glossy slider button to the existing React
// export. Reuse its React renderer and Lucide icons without another runtime.
export function renderGlossyCallButton(h, ArrowIcon, PhoneIcon, {
  onClick,
  label = 'Contattami',
}) {
  return h('button', {
    type: 'button',
    className: 'glossy-call-button',
    'aria-label': label,
    onClick,
  },
  h('span', { className: 'glossy-call-slider', 'aria-hidden': true },
    h(ArrowIcon, { className: 'glossy-call-arrow', strokeWidth: 1.8 }),
    h(PhoneIcon, { className: 'glossy-call-phone', strokeWidth: 1.8 }),
  ),
  h('span', { className: 'glossy-call-label', 'aria-hidden': true }, label));
}
