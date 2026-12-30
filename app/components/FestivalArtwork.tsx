import type {CSSProperties} from "react";
import type {DisplayThemeId} from "../../config/festivalThemes";

/** Same realistic prop as the selected full-page edition, at ribbon scale. */
export default function FestivalArtwork({theme}:{theme:DisplayThemeId}){
 return <span aria-hidden="true" className="festival-ribbon-art festival-ribbon-natural" style={{"--ribbon-prop":'url("/festival-natural/'+theme+'.png")'} as CSSProperties}>
  <i/><i/><b/><b/>
 </span>;
}
