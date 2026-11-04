import backData from "../assets/partner-spheal/back.json";
import backUrl from "../assets/partner-spheal/back.png?no-inline";
import frontData from "../assets/partner-spheal/front.json";
import frontUrl from "../assets/partner-spheal/front.png?no-inline";

// Ship the LiClick art with the game; base form, icons and shinies reuse Spheal.
const battleAtlases = {
  "1902-gigantamax": { url: frontUrl, data: frontData },
  "back/1902-gigantamax": { url: backUrl, data: backData },
};

export function getPartnerSphealAtlas(path: string) {
  return Object.hasOwn(battleAtlases, path) ? battleAtlases[path as keyof typeof battleAtlases] : undefined;
}
