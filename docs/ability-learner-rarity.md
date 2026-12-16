<!--
SPDX-FileCopyrightText: 2026 FuQuan233/pokerogue contributors

SPDX-License-Identifier: CC-BY-NC-SA-4.0
-->

# 特性学习器稀有度

分级以当前福泉版本的实际机制为依据。学习器可替换任意一个特性或被动，融合还可组合多个特性，因此评估的是自由搭配时的收益与上限，不按原生宝可梦的稀有程度分配。

这是按机制制定的一版平衡配置，尚未通过长期掉落和通关数据校准。

| 颜色 | 代码档位 | 分级原则 |
| --- | --- | --- |
| 白 | `COMMON` | 收益较低、触发面很窄、主要存在负面效果，或依赖特定物种形态而缺乏通用收益。 |
| 蓝 | `GREAT` | 稳定的基础保护、功能性收益、有限增幅或较容易触发的条件效果。 |
| 黄 | `ULTRA` | 强力增伤、单属性免疫、天气／场地发动机，或需要配招与其他条件支持的核心组件。 |
| 红 | `ROGUE` | 攻防翻倍、广泛防护、连续成长，或自由组合后具有特别高上限的核心特性。 |

普通四档随机学习器仅在经典模式出现，各自在对应奖励池中的基础权重为 4。权重是池内份额，不是掉落百分比；实际出现概率仍受奖励档位、队伍情况和其他奖励权重影响。不使用紫色 `MASTER` 档。

吞日和皎月取消原来的单独白色掉落入口，分别按黄色、红色出现。在经典模式下由对应档的通用学习器池生成；其他模式保留原有可获取性，使用对应档的专属入口，基础权重均为 4。两者不再保留原先各占白池总权重 0.5% 的规则。蔽日招式学习器仍在白色池，保留占当前白池总权重 0.5% 的规则。

关键分级考虑：

- 大力士、瑜伽之力、毛皮大衣、冰鳞粉的攻防倍率，以及神奇守护、魔法防守、魔法镜等强防护，放红档。
- 单纯、唱反调、无防守、先行治疗等特性的组合上限很高，放红档；其中无防守可配合一击必杀招式，但仍受各招式与目标的现有规则限制。
- 自信过度、苍白嘶鸣、漆黑嘶鸣、异兽提升、魂心等连续成长效果，以及叠加其他效果的变体统一放红档。鳗鳗高升同时具有浮游与击杀成长，因此也放红档。
- 羁绊变身在当前代码中对非羁绊忍蛙也有击杀后提高攻击、特攻、速度的效果，放红档。变幻自如和自由者沿用当前可反复改变属性的实现，放红档。
- 画皮和结冻头的挡伤判断使用当前形态编号，不能直接按原生物种的单次挡伤收益估价，保守放红档。本次没有新增这两项在任意物种上的战斗实测。界限盾壳仍有按形态编号生效的状态保护，放黄档。
- 花之礼有通用的晴天下攻击／特防增益，不能按纯形态特性列白；实际融合限制仍由原有战斗逻辑执行。天气与场地发动机通常列黄。
- 菌丝之力虽让变化招式在同优先级内后出手，但保留了变化招式无视特性的核心效果，作为状态招式组合组件列黄。
- 皎月开启的月圆之夜可强化特定招式并触发专用招式转换，列红；吞日开启有期限的大黑天，列黄。
- 快来豹豹与发豹施令包含多项组合效果，列红。稀有度配置不改变这些特性的原有生效条件。

配置源为 [`src/data/balance/ability-learner-tiers.ts`](../src/data/balance/ability-learner-tiers.ts)。每个 `AbilityId` 都显式配置，新增特性时需要同时作出分级决定。`NONE` 和标记为未实现的特性不进入随机生成；部分实现的特性沿用原有可获取规则。

以下为当前完整清单；相同中文名的不同特性用 ID 区分。

## 白色：49 项

| 特性 | ID | 实现标记 |
| --- | --- | --- |
| 湿气 | `DAMP` | — |
| 变色 | `COLOR_CHANGE` | — |
| 吸盘 | `SUCTION_CUPS` | — |
| 发光 | `ILLUMINATE` | — |
| 熔岩铠甲 | `MAGMA_ARMOR` | — |
| 磁力 | `MAGNET_PULL` | — |
| 早起 | `EARLY_BIRD` | — |
| 怪力钳 | `HYPER_CUTTER` | — |
| 懒惰 | `TRUANT` | — |
| 迷人之躯 | `CUTE_CHARM` | — |
| 阴晴不定 | `FORECAST` | — |
| 茂盛 | `OVERGROW` | — |
| 猛火 | `BLAZE` | — |
| 激流 | `TORRENT` | — |
| 虫之预感 | `SWARM` | — |
| 蹒跚 | `TANGLED_FEET` | — |
| 斗争心 | `RIVALRY` | — |
| 不屈之心 | `STEADFAST` | — |
| 一般皮肤 | `NORMALIZE` | — |
| 慢出 | `STALL` | — |
| 危险预知 | `ANTICIPATION` | — |
| 预知梦 | `FOREWARN` | — |
| 慢启动 | `SLOW_START` | — |
| 察觉 | `FRISK` | — |
| 多属性 | `MULTITYPE` | — |
| 软弱 | `DEFEATIST` | — |
| 治愈之心 | `HEALER` | — |
| 重金属 | `HEAVY_METAL` | — |
| 轻金属 | `LIGHT_METAL` | — |
| 健壮胸肌 | `BIG_PECKS` | — |
| 达摩模式 | `ZEN_MODE` | — |
| 战斗切换 | `STANCE_CHANGE` | — |
| 气场破坏 | `AURA_BREAK` | — |
| 跃跃欲逃 | `WIMP_OUT` | — |
| 危险回避 | `EMERGENCY_EXIT` | — |
| 鱼群 | `SCHOOLING` | — |
| 群聚变形 | `POWER_CONSTRUCT` | — |
| 接球手 | `RECEIVER` | — |
| 化学之力 | `POWER_OF_ALCHEMY` | — |
| ＡＲ系统 | `RKS_SYSTEM` | — |
| 捡球 | `BALL_FETCH` | — |
| 螺旋尾鳍 | `PROPELLER_TAIL` | — |
| 一口导弹 | `GULP_MISSILE` | — |
| 坚毅 | `STALWART` | — |
| 拟态 | `MIMICRY` | — |
| 饱了又饿 | `HUNGER_SWITCH` | — |
| 怪药 | `CURIOUS_MEDICINE` | — |
| 全能变身 | `ZERO_TO_HERO` | — |
| 太晶变形 | `TERA_SHIFT` | — |

## 蓝色：102 项

| 特性 | ID | 实现标记 |
| --- | --- | --- |
| 恶臭 | `STENCH` | — |
| 战斗盔甲 | `BATTLE_ARMOR` | — |
| 柔软 | `LIMBER` | — |
| 沙隐 | `SAND_VEIL` | — |
| 静电 | `STATIC` | — |
| 迟钝 | `OBLIVIOUS` | — |
| 无关天气 | `CLOUD_NINE` | — |
| 不眠 | `INSOMNIA` | — |
| 免疫 | `IMMUNITY` | — |
| 鳞粉 | `SHIELD_DUST` | — |
| 我行我素 | `OWN_TEMPO` | — |
| 踩影 | `SHADOW_TAG` | — |
| 粗糙皮肤 | `ROUGH_SKIN` | — |
| 孢子 | `EFFECT_SPORE` | — |
| 同步 | `SYNCHRONIZE` | — |
| 恒净之躯 | `CLEAR_BODY` | — |
| 自然回复 | `NATURAL_CURE` | — |
| 复制 | `TRACE` | — |
| 毒刺 | `POISON_POINT` | — |
| 精神力 | `INNER_FOCUS` | — |
| 水幕 | `WATER_VEIL` | — |
| 雨盘 | `RAIN_DISH` | — |
| 压迫感 | `PRESSURE` | — |
| 火焰之躯 | `FLAME_BODY` | — |
| 逃跑 | `RUN_AWAY` | — |
| 锐利目光 | `KEEN_EYE` | — |
| 正电 | `PLUS` | — |
| 负电 | `MINUS` | — |
| 黏着 | `STICKY_HOLD` | — |
| 蜕皮 | `SHED_SKIN` | — |
| 神奇鳞片 | `MARVEL_SCALE` | — |
| 污泥浆 | `LIQUID_OOZE` | — |
| 沙穴 | `ARENA_TRAP` | — |
| 干劲 | `VITAL_SPIRIT` | — |
| 白色烟雾 | `WHITE_SMOKE` | — |
| 硬壳盔甲 | `SHELL_ARMOR` | — |
| 气闸 | `AIR_LOCK` | — |
| 雪隐 | `SNOW_CLOAK` | — |
| 贪吃鬼 | `GLUTTONY` | — |
| 耐热 | `HEATPROOF` | — |
| 铁拳 | `IRON_FIST` | — |
| 湿润之躯 | `HYDRATION` | — |
| 飞毛腿 | `QUICK_FEET` | — |
| 叶子防守 | `LEAF_GUARD` | — |
| 引爆 | `AFTERMATH` | — |
| 冰冻之躯 | `ICE_BODY` | — |
| 舍身 | `RECKLESS` | — |
| 梦魇 | `BAD_DREAMS` | — |
| 顺手牵羊 | `PICKPOCKET` | — |
| 紧张感 | `UNNERVE` | — |
| 诅咒之躯 | `CURSED_BODY` | — |
| 友情防守 | `FRIEND_GUARD` | — |
| 碎裂铠甲 | `WEAK_ARMOR` | — |
| 中毒激升 | `TOXIC_BOOST` | — |
| 受热激升 | `FLARE_BOOST` | — |
| 心灵感应 | `TELEPATHY` | — |
| 防尘 | `OVERCOAT` | — |
| 毒手 | `POISON_TOUCH` | — |
| 奇迹皮肤 | `WONDER_SKIN` | — |
| 分析 | `ANALYTIC` | — |
| 木乃伊 | `MUMMY` | — |
| 正义之心 | `JUSTIFIED` | — |
| 胆怯 | `RATTLED` | — |
| 沙之力 | `SAND_FORCE` | — |
| 铁刺 | `IRON_BARBS` | — |
| 胜利之星 | `VICTORY_STAR` | — |
| 芳香幕 | `AROMA_VEIL` | — |
| 花幕 | `FLOWER_VEIL` | — |
| 防弹 | `BULLETPROOF` | — |
| 甜幕 | `SWEET_VEIL` | 部分实现 |
| 草之毛皮 | `GRASS_PELT` | — |
| 黏滑 | `GOOEY` | — |
| 遇水凝固 | `WATER_COMPACTION` | — |
| 蹲守 | `STAKEOUT` | — |
| 怒火冲天 | `BERSERK` | — |
| 远隔 | `LONG_REACH` | — |
| 湿润之声 | `LIQUID_VOICE` | — |
| 腐蚀 | `CORROSION` | — |
| 飞出的内在物 | `INNARDS_OUT` | — |
| 蓄电池 | `BATTERY` | — |
| 卷发 | `TANGLING_HAIR` | — |
| 金属防护 | `FULL_METAL_BODY` | — |
| 棉絮 | `COTTON_DOWN` | — |
| 镜甲 | `MIRROR_ARMOR` | — |
| 蒸汽机 | `STEAM_ENGINE` | — |
| 吐沙 | `SAND_SPIT` | — |
| 能量点 | `POWER_SPOT` | — |
| 除障 | `SCREEN_CLEANER` | — |
| 灭亡之躯 | `PERISH_BODY` | — |
| 游魂 | `WANDERING_SPIRIT` | — |
| 粉彩护幕 | `PASTEL_VEIL` | — |
| 速击 | `QUICK_DRAW` | — |
| 甩不掉的气味 | `LINGERING_AROMA` | — |
| 掉出种子 | `SEED_SOWER` | — |
| 热交换 | `THERMAL_EXCHANGE` | — |
| 看门犬 | `GUARD_DOG` | — |
| 风力发电 | `WIND_POWER` | — |
| 同台共演 | `COSTAR` | — |
| 毒满地 | `TOXIC_DEBRIS` | — |
| 甘露之蜜 | `SUPERSWEET_SYRUP` | — |
| 款待 | `HOSPITALITY` | — |
| 归零化境 | `TERAFORM_ZERO` | — |

## 黄色：122 项

| 特性 | ID | 实现标记 |
| --- | --- | --- |
| 降雨 | `DRIZZLE` | — |
| 结实 | `STURDY` | — |
| 蓄电 | `VOLT_ABSORB` | — |
| 储水 | `WATER_ABSORB` | — |
| 复眼 | `COMPOUND_EYES` | — |
| 引火 | `FLASH_FIRE` | — |
| 威吓 | `INTIMIDATE` | — |
| 飘浮 | `LEVITATE` | — |
| 避雷针 | `LIGHTNING_ROD` | — |
| 天恩 | `SERENE_GRACE` | — |
| 悠游自如 | `SWIFT_SWIM` | — |
| 叶绿素 | `CHLOROPHYLL` | — |
| 隔音 | `SOUNDPROOF` | — |
| 扬沙 | `SAND_STREAM` | — |
| 厚脂肪 | `THICK_FAT` | — |
| 捡拾 | `PICKUP` | — |
| 活力 | `HUSTLE` | — |
| 毅力 | `GUTS` | — |
| 坚硬脑袋 | `ROCK_HEAD` | — |
| 日照 | `DROUGHT` | — |
| 电气引擎 | `MOTOR_DRIVE` | — |
| 愤怒穴位 | `ANGER_POINT` | — |
| 轻装 | `UNBURDEN` | — |
| 干燥皮肤 | `DRY_SKIN` | — |
| 下载 | `DOWNLOAD` | — |
| 连续攻击 | `SKILL_LINK` | — |
| 太阳之力 | `SOLAR_POWER` | — |
| 狙击手 | `SNIPER` | — |
| 技术高手 | `TECHNICIAN` | — |
| 破格 | `MOLD_BREAKER` | — |
| 超幸运 | `SUPER_LUCK` | — |
| 过滤 | `FILTER` | — |
| 胆量 | `SCRAPPY` | — |
| 引水 | `STORM_DRAIN` | — |
| 坚硬岩石 | `SOLID_ROCK` | — |
| 降雪 | `SNOW_WARNING` | — |
| 采蜜 | `HONEY_GATHER` | — |
| 花之礼 | `FLOWER_GIFT` | — |
| 强行 | `SHEER_FORCE` | — |
| 不服输 | `DEFIANT` | — |
| 收获 | `HARVEST` | — |
| 拨沙 | `SAND_RUSH` | — |
| 穿透 | `INFILTRATOR` | — |
| 食草 | `SAP_SIPPER` | — |
| 涡轮火焰 | `TURBOBLAZE` | — |
| 兆级电压 | `TERAVOLT` | — |
| 颊囊 | `CHEEK_POUCH` | — |
| 魔术师 | `MAGICIAN` | — |
| 好胜 | `COMPETITIVE` | — |
| 强壮之颚 | `STRONG_JAW` | — |
| 冰冻皮肤 | `REFRIGERATE` | — |
| 疾风之翼 | `GALE_WINGS` | — |
| 超级发射器 | `MEGA_LAUNCHER` | — |
| 硬爪 | `TOUGH_CLAWS` | — |
| 妖精皮肤 | `PIXILATE` | — |
| 飞行皮肤 | `AERILATE` | — |
| 暗黑气场 | `DARK_AURA` | — |
| 妖精气场 | `FAIRY_AURA` | — |
| 始源之海 | `PRIMORDIAL_SEA` | — |
| 终结之地 | `DESOLATE_LAND` | — |
| 德尔塔气流 | `DELTA_STREAM` | — |
| 持久力 | `STAMINA` | — |
| 不仁不义 | `MERCILESS` | — |
| 界限盾壳 | `SHIELDS_DOWN` | — |
| 钢能力者 | `STEELWORKER` | — |
| 拨雪 | `SLUSH_RUSH` | — |
| 电气皮肤 | `GALVANIZE` | — |
| 冲浪之尾 | `SURGE_SURFER` | — |
| 绝对睡眠 | `COMATOSE` | — |
| 女王的威严 | `QUEENLY_MAJESTY` | — |
| 舞者 | `DANCER` | — |
| 毛茸茸 | `FLUFFY` | — |
| 鲜艳之躯 | `DAZZLING` | — |
| 电气制造者 | `ELECTRIC_SURGE` | — |
| 精神制造者 | `PSYCHIC_SURGE` | — |
| 薄雾制造者 | `MISTY_SURGE` | — |
| 青草制造者 | `GRASSY_SURGE` | — |
| 棱镜装甲 | `PRISM_ARMOR` | — |
| 脑核之力 | `NEUROFORCE` | — |
| 不挠之剑 | `INTREPID_SWORD` | — |
| 不屈之盾 | `DAUNTLESS_SHIELD` | — |
| 庞克摇滚 | `PUNK_ROCK` | — |
| 熟成 | `RIPEN` | — |
| 钢之意志 | `STEELY_SPIRIT` | — |
| 一猩一意 | `GORILLA_TACTICS` | — |
| 化学变化气体 | `NEUTRALIZING_GAS` | — |
| 无形拳 | `UNSEEN_FIST` | — |
| 电晶体 | `TRANSISTOR` | — |
| 龙颚 | `DRAGONS_MAW` | — |
| 愤怒甲壳 | `ANGER_SHELL` | — |
| 洁净之盐 | `PURIFYING_SALT` | — |
| 焦香之躯 | `WELL_BAKED_BODY` | — |
| 乘风 | `WIND_RIDER` | — |
| 搬岩 | `ROCKY_PAYLOAD` | — |
| 发号施令 | `COMMANDER` | — |
| 电力转换 | `ELECTROMORPHOSIS` | — |
| 古代活性 | `PROTOSYNTHESIS` | — |
| 夸克充能 | `QUARK_DRIVE` | — |
| 灾祸之鼎 | `VESSEL_OF_RUIN` | — |
| 灾祸之剑 | `SWORD_OF_RUIN` | — |
| 灾祸之简 | `TABLETS_OF_RUIN` | — |
| 灾祸之玉 | `BEADS_OF_RUIN` | — |
| 反刍 | `CUD_CHEW` | — |
| 锋锐 | `SHARPNESS` | — |
| 尾甲 | `ARMOR_TAIL` | — |
| 食土 | `EARTH_EATER` | — |
| 菌丝之力 | `MYCELIUM_MIGHT` | — |
| 心眼 | `MINDS_EYE` | — |
| 毒锁链 | `TOXIC_CHAIN` | — |
| 面影辉映 | `EMBODY_ASPECT_TEAL` | — |
| 面影辉映 | `EMBODY_ASPECT_WELLSPRING` | — |
| 面影辉映 | `EMBODY_ASPECT_HEARTHFLAME` | — |
| 面影辉映 | `EMBODY_ASPECT_CORNERSTONE` | — |
| 毒傀儡 | `POISON_PUPPETEER` | — |
| 贯穿钻 | `PIERCING_DRILL` | — |
| 龙皮肤 | `DRAGONIZE` | — |
| 超级日光 | `MEGA_SOL` | — |
| 火焰鬃毛 | `FIRE_MANE` | — |
| 辣椒喷发 | `SPICY_SPRAY` | — |
| 波导防护 | `AURA_GUARD` | 接触类招式伤害减半，对非接触招式无效。 |
| 特级 | `SPECIAL_ORDER` | 出场时特攻提高一级。 |
| 吞日 | `SUN_DEVOURER` | — |

## 红色：46 项

| 特性 | ID | 实现标记 |
| --- | --- | --- |
| 加速 | `SPEED_BOOST` | — |
| 神奇守护 | `WONDER_GUARD` | — |
| 大力士 | `HUGE_POWER` | — |
| 瑜伽之力 | `PURE_POWER` | — |
| 单纯 | `SIMPLE` | — |
| 毒疗 | `POISON_HEAL` | — |
| 适应力 | `ADAPTABILITY` | — |
| 魔法防守 | `MAGIC_GUARD` | — |
| 无防守 | `NO_GUARD` | — |
| 纯朴 | `UNAWARE` | — |
| 有色眼镜 | `TINTED_LENS` | — |
| 唱反调 | `CONTRARY` | — |
| 多重鳞片 | `MULTISCALE` | — |
| 心情不定 | `MOODY` | — |
| 再生力 | `REGENERATOR` | — |
| 变身者 | `IMPOSTER` | — |
| 自信过度 | `MOXIE` | — |
| 魔法镜 | `MAGIC_BOUNCE` | — |
| 恶作剧之心 | `PRANKSTER` | — |
| 变幻自如 | `PROTEAN` | — |
| 毛皮大衣 | `FUR_COAT` | — |
| 亲子爱 | `PARENTAL_BOND` | — |
| 水泡 | `WATER_BUBBLE` | — |
| 先行治疗 | `TRIAGE` | — |
| 画皮 | `DISGUISE` | — |
| 牵绊变身 | `BATTLE_BOND` | — |
| 魂心 | `SOUL_HEART` | — |
| 异兽提升 | `BEAST_BOOST` | — |
| 幻影防守 | `SHADOW_SHIELD` | — |
| 自由者 | `LIBERO` | — |
| 冰鳞粉 | `ICE_SCALES` | — |
| 结冻头 | `ICE_FACE` | — |
| 苍白嘶鸣 | `CHILLING_NEIGH` | — |
| 漆黑嘶鸣 | `GRIM_NEIGH` | — |
| 人马一体 | `AS_ONE_GLASTRIER` | — |
| 人马一体 | `AS_ONE_SPECTRIER` | — |
| 黄金之躯 | `GOOD_AS_GOLD` | — |
| 绯红脉动 | `ORICHALCUM_PULSE` | — |
| 强子引擎 | `HADRON_ENGINE` | — |
| 跟风 | `OPPORTUNIST` | — |
| 大将 | `SUPREME_OVERLORD` | — |
| 太晶甲壳 | `TERA_SHELL` | — |
| 鳗鳗高升 | `EELEVATE` | — |
| 皎月 | `MOON_RADIANCE` | — |
| 快来豹豹 | `KUAI_LAI_BAO_BAO` | — |
| 发豹施令 | `FA_BAO_SHI_LING` | — |

## 不进入随机生成

| 特性 | ID | 原因 | 配置档位 |
| --- | --- | --- | --- |
| 无 | `NONE` | 无特性占位 | `COMMON` |
| 笨拙 | `KLUTZ` | 未实现 | `COMMON` |
| 幻觉 | `ILLUSION` | 未实现 | `COMMON` |
| 共生 | `SYMBIOSIS` | 未实现 | `GREAT` |
| 未知特性314 | `ABILITY_314` | 未实现 | `COMMON` |
| 未知特性317 | `ABILITY_317` | 未实现 | `COMMON` |
