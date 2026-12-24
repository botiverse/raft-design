/**
 * How a finger picks up something that can be dragged
 * (design/foundations/states.md#dragging-on-a-touch-screen), with the sensors
 * of `touch-drag.ts`:
 *
 * - hold still for `TOUCH_DRAG_HOLD_MS`: the item is armed, the same moment a
 *   long press opens a menu (raft-ui's ContextMenuTrigger, iOS: 500ms);
 * - then move by `TOUCH_DRAG_DISTANCE_PX`: the drag starts, and whoever owns a
 *   menu that opened closes it in `onDragStart`;
 * - move by more than `TOUCH_DRAG_TOLERANCE_PX` before the hold is up, or put a
 *   second finger down: it was a scroll or a pinch, and the item lets go.
 *
 * dnd-kit's delay constraint starts the drag the moment the hold is up, at the
 * same time as the long press opens the menu, so the two fight. Starting on the
 * first move after the hold lets holding still mean "menu" and holding then
 * moving mean "drag", as on iOS.
 *
 * Pair `HoldThenMoveTouchSensor` with `MouseOnlyPointerSensor`, not dnd-kit's
 * PointerSensor: a phone sends `pointerdown` (pointerType "touch") before
 * `touchstart`, and the sensor that takes the press first keeps it, so a
 * PointerSensor would pick up every touch on its distance and the touch sensor
 * would never run.
 *
 * The numbers have a file of their own so a part that only shares the timing
 * (a tooltip, a tab, pull-to-refresh) doesn't load the sensors and
 * `@dnd-kit/core`: the build inlines a number but keeps the import it came from
 * (touch-drag-constants.test.ts).
 */
export const TOUCH_DRAG_HOLD_MS = 500;
export const TOUCH_DRAG_DISTANCE_PX = 10;
export const TOUCH_DRAG_TOLERANCE_PX = 10;
