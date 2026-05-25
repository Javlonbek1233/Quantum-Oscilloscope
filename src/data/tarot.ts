import { TarotCard } from "../types";

export const TAROT_DECK: TarotCard[] = [
  {
    id: "the_fool",
    name: "The Fool",
    type: "major",
    uprightMeaning: "Beginning, spontaneous ventures, leap of faith, pure potential, innocence.",
    reversedMeaning: "Recklessness, risk-taking, state of suspension, hesitation, naivety.",
    description: "A young wanderer stands at the edge of a precipice, staring into the heavens with full trust in the winds. It represents infinite beginnings, untamable courage, and the pure canvas of a spirit unburdened by past expectations.",
    symbol: "🔮",
    element: "Air"
  },
  {
    id: "the_magician",
    name: "The Magician",
    type: "major",
    uprightMeaning: "Manifestation, resourcefulness, willpower, mastery, inner power.",
    reversedMeaning: "Manipulations, illusions, wasted talent, blockages in creative flow.",
    description: "With one hand pointed to the high stars and one pointed to the earth, the Magician acts as a lightning rod for divine power, manifesting intent into physical reality using the tools of the four elements.",
    symbol: "🪄",
    element: "Air"
  },
  {
    id: "the_high_priestess",
    name: "The High Priestess",
    type: "major",
    uprightMeaning: "Intuition, sacred secrets, subconscious wisdom, spiritual secrets, dreaming.",
    reversedMeaning: "Ignored whispers, superficial intentions, fear of intuitive choices.",
    description: "Seated between the pillars of dark and light, holding a scroll of eternal laws, she whispers that the greatest truths cannot be reasoned out, only felt in the silence of your quietest meditation.",
    symbol: "🌙",
    element: "Water"
  },
  {
    id: "the_empress",
    name: "The Empress",
    type: "major",
    uprightMeaning: "Feminine power, natural beauty, abundance, birth, creative flow.",
    reversedMeaning: "Creative blocks, dependence on others, stifled expression, smothering.",
    description: "Surrounded by a golden wheat field and a lush celestial forest, the crowned Empress sits on velvet cushions. She represents nesting, safety, physical creation, and the infinite beauty of Mother Nature.",
    symbol: "👑",
    element: "Earth"
  },
  {
    id: "the_emperor",
    name: "The Emperor",
    type: "major",
    uprightMeaning: "Structure, authority, father figure, solid foundations, protective order.",
    reversedMeaning: "Tyranny, loss of control, rigid boundaries, unyielding coldness.",
    description: "Seated on a solid stone throne carved with ram heads, the Emperor rules with logical planning and strong protective circles. He represents stabilizing chaos into stable, productive systems.",
    symbol: "🏛️",
    element: "Fire"
  },
  {
    id: "the_hierophant",
    name: "The Hierophant",
    type: "major",
    uprightMeaning: "Tradition, spiritual guidance, safe wisdom, mentorship, higher learning.",
    reversedMeaning: "Rebellion, custom paths, breaking free from cage structures, original thoughts.",
    description: "The Hierophant is the bridge between the human intellect and the sacred structures of the temple. He represents finding community in shared spiritual guidelines and traditional wisdom.",
    symbol: "🗝️",
    element: "Earth"
  },
  {
    id: "the_lovers",
    name: "The Lovers",
    type: "major",
    uprightMeaning: "Harmony, soul relationships, dual balance, core alignment, decisions.",
    reversedMeaning: "Disharmony, misaligned values, inner conflict, bad trust.",
    description: "Standing beneath the glowing wings of an angel, two souls stand in mutual vulnerability. This card reminds us to choose paths that resonate authentically with our deep, core code of values.",
    symbol: "💖",
    element: "Air"
  },
  {
    id: "the_chariot",
    name: "The Chariot",
    type: "major",
    uprightMeaning: "Willpower, fast victory, control, alignment of chaotic forces, journey.",
    reversedMeaning: "Lack of steering, sudden speed bumps, uncontrolled emotion, aggressive push.",
    description: "A brave warrior drives a chariot pulled by opposing black and white sphinxes. The horses pull in different directions, but are guided smoothly to a single destination through sheer focus of willpower.",
    symbol: "🏇",
    element: "Water"
  },
  {
    id: "strength",
    name: "Strength",
    type: "major",
    uprightMeaning: "Fortitute, brave gentleness, patient endurance, compassion, taming shadows.",
    reversedMeaning: "Raw anger, self-doubt, weaknesses, feeling overwhelmed, losing calm.",
    description: "A graceful maiden gently closes the jaws of a fierce lion. This card displays the triumph of gentle perseverance, kindness, and spiritual resilience over crude physical force.",
    symbol: "🦁",
    element: "Fire"
  },
  {
    id: "the_hermit",
    name: "The Hermit",
    type: "major",
    uprightMeaning: "Soul-searching, quiet isolation, inner guidance, spiritual lighting, solitude.",
    reversedMeaning: "Loneliness, withdrawal, rejection of advice, paranoid isolation.",
    description: "Standing alone atop a snow-capped spiritual pass, holding high a single staff and a lantern burning with the six-pointed star of truth, the Hermit demonstrates that deep answers are found by marching inward first.",
    symbol: "🕯️",
    element: "Earth"
  },
  {
    id: "wheel_of_fortune",
    name: "Wheel of Fortune",
    type: "major",
    uprightMeaning: "Destiny, sudden fortune, turning point, karma, changes.",
    reversedMeaning: "Bad cycles, clinging to control, unexpected twists, resisting cosmic flows.",
    description: "A huge, glowing wheel spun by celestial creatures rises in the sky. This is a reminder that life exists in cycles; when you are high, be humble, and when you are low, find comfort in knowing that the wheel must spin again.",
    symbol: "🌀",
    element: "Fire"
  },
  {
    id: "justice",
    name: "Justice",
    type: "major",
    uprightMeaning: "Truth, fairness, cause and effect, legal matters, moral responsibility.",
    reversedMeaning: "Dishonesty, bias, refusal of accountability, unfair actions.",
    description: "Poised perfectly under a red celestial veil, holding an upright sword and a balanced scale. Justice whispers that your current circumstances are the direct seeds of past decisions, calling you to lead an honest path.",
    symbol: "⚖️",
    element: "Air"
  },
  {
    id: "the_hanged_man",
    name: "The Hanged Man",
    type: "major",
    uprightMeaning: "Surrender, new angles, letting go, patience, spiritual sacrifice.",
    reversedMeaning: "Delay, gridlock, resisting surrender, needless sacrifice, procrastination.",
    description: "Suspended upside down from a wooden cross, yet with a radiant halo of golden light surrounding his calm expression, he represents the beautiful peace that comes when we stop fighting the universe and peacefully let go.",
    symbol: "🤸",
    element: "Water"
  },
  {
    id: "death",
    name: "Death (Rebirth)",
    type: "major",
    uprightMeaning: "Endings, transformation, shedding skin, beautiful rebirth, fresh empty canvas.",
    reversedMeaning: "Refusal to let go, dragging decay, stagnation, fear of starting fresh.",
    description: "A pale horse carrying a dark banner with a white rose moves across the land. The old must decay so the fresh seeds of the future feel room to bloom. It is not an end, but a powerful spiritual transition.",
    symbol: "💀",
    element: "Water"
  },
  {
    id: "temperance",
    name: "Temperance",
    type: "major",
    uprightMeaning: "Balance, moderation, mixing opposites, inner peace, health synthesis.",
    reversedMeaning: "Excess, disharmony, competing interests, clashing philosophies.",
    description: "An angelic spirit pours liquid back and forth between two glowing cups without spilling a single drop, signifying alchemy, moderation, and the beautiful integration of mind, body, and soul.",
    symbol: "🏺",
    element: "Fire"
  },
  {
    id: "the_star",
    name: "The Star",
    type: "major",
    uprightMeaning: "Hope, healing, star blessings, rejuvenation, inner light, cosmic serenity.",
    reversedMeaning: "Despair, shattered faith, absolute dryness, pessimistic thoughts.",
    description: "Beneath a massive, brilliant eight-pointed star, a maiden pours pure water back into the stream and the ground. This card radiates supreme calm, spiritual healing, and celestial promise after the storm.",
    symbol: "⭐",
    element: "Air"
  },
  {
    id: "the_moon",
    name: "The Moon",
    type: "major",
    uprightMeaning: "Fantasy, illusion, dream realms, whispers of intuition, deep mysteries.",
    reversedMeaning: "Unmasking deceit, sorting reality, releasing long fears, clearer vision.",
    description: "Two wolves howl at a large glowing crescent moon, as a crab crawl slowly out of the deep pool of the subconscious. It is the card of illusions, reminding you to look beyond shadows into the truth.",
    symbol: "🌙",
    element: "Water"
  },
  {
    id: "the_sun",
    name: "The Sun",
    type: "major",
    uprightMeaning: "Warm joy, victory, radiant health, absolute success, pure clarity.",
    reversedMeaning: "Temporary clouds, blocked light, delayed success, arrogance.",
    description: "A joyful child on a white horse laughs under a giant, blazing sun adorned with radiant sunflowers. It represents total alignment, success, joy, energy, and absolute truth basking in the light.",
    symbol: "☀️",
    element: "Fire"
  },
  {
    id: "the_world",
    name: "The World",
    type: "major",
    uprightMeaning: "Completion, integration, travel, spiritual achievement, total wholeness.",
    reversedMeaning: "Near completion, loose ends, taking shortcuts, delayed endings.",
    description: "A magical dancer floats inside a lush green laurel wreath, surrounded by celestial symbols of the elements. It represents the beautiful conclusion of a soul's long evolutionary circle, enjoying absolute absolute wholeness.",
    symbol: "🌍",
    element: "Earth"
  }
];
