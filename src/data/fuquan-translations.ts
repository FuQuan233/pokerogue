import { SUPPORTED_LANGUAGES } from "#system/supported-languages";
import type { i18n } from "i18next";
import chineseFallbacks from "./fuquan-zh-fallbacks.json";

function fillChineseFallbacks(
  instance: i18n,
  language: string,
  namespace: string,
  resources: Record<string, unknown>,
  prefix = "",
): void {
  for (const [key, value] of Object.entries(resources)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") {
      const current = instance.getResource(language, namespace, path);
      if (!current || current === instance.getResource("en", namespace, path)) {
        instance.addResource(language, namespace, path, value);
      }
    } else if (value && typeof value === "object") {
      fillChineseFallbacks(instance, language, namespace, value as Record<string, unknown>, path);
    }
  }
}

/** Private-server text stays outside the upstream locales submodule. */
export function registerFuquanTranslations(instance: i18n): void {
  // The pinned upstream locale omits hundreds of move effects. Keep a shipped Chinese
  // fallback in the main repo; never depend on an untracked legacy locales directory.
  // Existing upstream translations win, including future translation updates.
  for (const language of ["zh-Hans", "zh-Hant"]) {
    // The private versions have different stat drops and Full Moon behavior.
    for (const key of ["makeItRain", "lunarDance"] as const) {
      instance.addResource(language, "move", key + ".effect", chineseFallbacks.move[key].effect);
    }
    for (const [namespace, resources] of Object.entries(chineseFallbacks)) {
      fillChineseFallbacks(instance, language, namespace, resources);
    }
  }
  for (const language of SUPPORTED_LANGUAGES) {
    instance.addResourceBundle(
      language,
      "abilityTriggers",
      {
        faBaoShiLing: "{{pokemonName}}的第一特性变成了{{abilityName}}！",
      },
      true,
      true,
    );
    instance.addResourceBundle(
      language,
      "ability",
      {
        faBaoShiLing: {
          name: "发豹施令",
          description:
            "地面系和冰系招式威力提高50%；火、冰属性招式伤害减半；受到水属性招式时免疫并回复最大HP的1/4。出场时将场上其他宝可梦的第一特性槽改为懒惰，换下后恢复原特性。",
        },
      },
      true,
      true,
    );
    instance.addResourceBundle(
      language,
      "pokemon",
      { baolilong: "豹鲤龙", tubaoqiu: "土豹球", partnerSpheal: "搭档海豹球" },
      true,
      true,
    );
    instance.addResourceBundle(
      language,
      "pokemonCategory",
      { baolilongCategory: "海豹龙宝可梦", tubaoqiuCategory: "泥衣海豹宝可梦", partnerSphealCategory: "拍手宝可梦" },
      true,
      true,
    );
    instance.addResourceBundle(
      language,
      "modifierType",
      { EvolutionItem: { SPHEAL_STONE: "海豹球进化石" } },
      true,
      true,
    );
    instance.addResourceBundle(
      language,
      "modifierType",
      {
        ModifierType: {
          ROCKET_TEAM_BADGE: {
            name: "火箭队工牌",
            description: "我们是穿梭在银河的火箭队！白洞，白色的明天在等着我们！！就是这样~喵~~~~",
          },
          LABOR_LAW: {
            name: "《劳动法》",
            description: "NPC训练家战斗开始时，对方每只宝可梦独立有28.57%的概率无法出战。最多持有1个。",
          },
          PENSION_INSURANCE: {
            name: "养老保险",
            description: "每层使第1至100关战斗后的金币减少10%，第101关起增加40%。最多持有5个。",
          },
          FIVE_YEAR_PLAN: {
            name: "五年规划",
            description: "本场战斗第5、10、15…回合，携带者的招式额外使用1次，不消耗额外PP。每只最多携带1个。",
          },
          PEOPLE_POWER: {
            name: "人民万岁",
            description:
              "获得时恢复全队HP、PP和异常状态（含倒下者）。出战者若为全队种族值总和最低者（含并列），六项种族值分别变为自身原值与全队对应项最高值的均值（向下取整，资格始终按原始或融合种族值判断）；倒下队员也计入。换下恢复原值，HP按比例变化。最多持有1个。",
          },
        },
      },
      true,
      true,
    );

    instance.addResourceBundle(
      language,
      "move",
      {
        eclipseSun: { name: "蔽日", effect: "将天气变为大黑天，持续5回合。" },
        brightMoon: { name: "明月", effect: "将天气变为月圆之夜，持续时间无限。" },
        thunderCrescentSlash: {
          name: "雷霆半月斩",
          effect: "攻击所有敌方目标，回复实际伤害一半的HP，有50%的概率使目标麻痹。",
        },
        moonlitBloodstorm: {
          name: "月色血风暴",
          effect: "攻击所有敌方目标并使其混乱。使用后消耗自身最大HP的一半，并结束月圆之夜。",
        },
        rollingSpheal: {
          name: "滚滚豹球",
          effect:
            "连续攻击所有敌人2轮，每轮分别判定命中。不论是否命中，每轮结束后自身速度提高1级。超极巨化时威力变为100且必中。",
        },
      },
      true,
      true,
    );
    instance.addResourceBundle(
      language,
      "ability",
      {
        kuaiLaiBaoBao: {
          name: "快来豹豹",
          description: "七只厚脂肪的海豹球抱在一起，有七段HP，当前HP段数越多，攻击次数越多。",
        },
        sunDevourer: { name: "吞日", description: "出场时将天气变为大黑天，持续5回合。" },
        moonRadiance: {
          name: "皎月",
          description: "出场时将天气变为月圆之夜。场上最后一只有效的皎月持有者退场后，天气消失。",
        },
      },
      true,
      true,
    );
    instance.addResourceBundle(language, "arenaFlyout", { darkSky: "大黑天", fullMoon: "月圆之夜" }, true, true);

    instance.addResourceBundle(language, "menu", { pvpChallenge: "队伍挑战" }, true, true);
    instance.addResourceBundle(
      language,
      "gameMode",
      {
        randomStats: "随机种族值",
        pvpChallenge: "队伍挑战",
      },
      true,
      true,
    );
    instance.addResourceBundle(
      language,
      "pvp",
      {
        battleStart: "队伍挑战开始！",
        vsPlayer: "对手：{{playerName}}",
        victory: "挑战成功！",
        defeat: "挑战失败！",
        returnToTeamSelect: "返回队伍选择。",
        inputCodeTitle: "导入挑战队伍",
        inputCodeInstruction: "粘贴对手的队伍代码，按回车确认。",
        codeEmpty: "请先输入队伍代码。",
        codeInvalid: "队伍代码无效，请检查是否复制完整。",
        exportHint: "导出通关队伍代码，与其他玩家进行队伍挑战。",
        exportSuccess: "队伍代码已复制。",
        exportFailed: "导出失败。",
        exportCode: "队伍代码：",
      },
      true,
      true,
    );
  }
}
