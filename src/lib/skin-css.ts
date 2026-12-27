/** Built URLs of the styles that load on demand. `?url` keeps them out of the page. */
import blueprint from "../styles/skins/blueprint.css?url";
import bubblegum from "../styles/skins/bubblegum.css?url";
import catppuccin from "../styles/skins/catppuccin.css?url";
import codetrace from "../styles/skins/codetrace.css?url";
import fleet from "../styles/skins/fleet.css?url";
import meow from "../styles/skins/meow.css?url";
import sketch from "../styles/skins/sketch.css?url";
import zed from "../styles/skins/zed.css?url";

export const LAZY_SKINS: Record<string, string> = { codetrace, fleet, zed, catppuccin, blueprint, sketch, bubblegum, meow };
