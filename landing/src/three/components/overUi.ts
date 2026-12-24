/** True when a click landed on the page's own controls and not on the scene behind them. */
export const overUi = (e: { nativeEvent: Event }) => Boolean((e.nativeEvent.target as Element | null)?.closest?.('a, button, input, select, textarea, label, .paper, .nav'))
