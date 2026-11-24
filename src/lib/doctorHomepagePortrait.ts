import type { CSSProperties } from "react";

// Match the top edge of each photo when the homepage crop needs more headroom.
const homepagePortraitStyles = new Map<string, CSSProperties>([
  ["/assets/doctors/portraits/zhou-yong.jpg", { objectPosition: "50% 7px", backgroundColor: "#2d313c" }],
  ["/assets/doctors/portraits/chen-jinbiao.png", { objectPosition: "50% 5px", backgroundColor: "#848188" }],
  ["/media/avatars/15c344af6d1383b64159726b", { objectPosition: "50% 5px", backgroundColor: "#3f4247" }], // 许利军
]);

export function getHomepagePortraitStyle(source: string, objectPosition?: string): CSSProperties {
  const adjusted = homepagePortraitStyles.get(source);
  return adjusted ? { ...adjusted, backgroundClip: "content-box" } : { objectPosition };
}
