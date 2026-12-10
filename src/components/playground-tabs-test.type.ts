/**
 * Inputs used to dispatch a cancelable wheel event to the playground tab list.
 */
export type DispatchPlaygroundTabsWheelInputType = {
  /**
   * Tab list receiving the wheel event.
   */
  tabList: HTMLElement;
  /**
   * Wheel values used to construct the event.
   */
  eventInit: WheelEventInit;
};

/**
 * Inputs used to send a touch gesture through the tab list.
 */
export type DispatchPlaygroundTabsTouchInputType = {
  /**
   * Tab list receiving the touch event.
   */
  tabList: HTMLElement;
  /**
   * Gesture event to dispatch.
   */
  type: 'touchstart' | 'touchmove';
  /**
   * Touch points at this stage of the gesture.
   */
  touches: Pick<Touch, 'clientX' | 'clientY'>[];
};
