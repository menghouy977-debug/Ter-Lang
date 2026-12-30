/** Capture before a lazy viewer mounts: focus and scroll can change during loading. */
export type LightboxReturn = {
  button: HTMLButtonElement;
  url: string;
  scroll: {left: number; top: number};
};

export function captureLightboxReturn(button: HTMLButtonElement): LightboxReturn {
  return {button, url:window.location.href, scroll:{left:window.scrollX,top:window.scrollY}};
}
