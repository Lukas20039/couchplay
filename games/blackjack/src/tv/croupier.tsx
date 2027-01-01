// Der Dealer als Figur: grüner Schirm, Fliege, Weste. Das Gesicht zeigt, wie es fürs Haus läuft.
export type Mood = "calm" | "happy" | "sad";

const MOUTH: Record<Mood, string> = {
  calm: "M90 103 Q100 107 110 103",
  happy: "M86 100 Q100 117 114 100 Q100 105 86 100Z",
  sad: "M89 109 Q100 99 111 109",
};

export function Croupier({ mood }: { mood: Mood }) {
  return (
    <svg class={`bj-croupier is-${mood}`} viewBox="0 0 200 200" aria-hidden="true">
      {/* Hemd, Weste, Ärmelhalter */}
      <path d="M22 200 Q24 146 72 134 L128 134 Q176 146 178 200Z" fill="#f4f1e8" />
      <path d="M48 200 L62 138 L84 133 L100 168 L116 133 L138 138 L152 200Z" fill="#1d2233" />
      <path d="M84 133 L100 168 L116 133 L124 135 L102 184 L98 184 L76 135Z" fill="#c9973a" />
      <path d="M24 178 L47 184 M153 184 L176 178" stroke="#b3203a" stroke-width="7" />
      <circle cx="100" cy="189" r="3" fill="#e7b94c" />
      {/* Hals, Kopf, Ohren */}
      <path d="M86 112 L114 112 L114 136 L100 146 L86 136Z" fill="#d99f72" />
      <ellipse cx="62" cy="82" rx="8" ry="11" fill="#e6b085" />
      <ellipse cx="138" cy="82" rx="8" ry="11" fill="#e6b085" />
      <path d="M64 70 Q64 122 100 124 Q136 122 136 70 Q134 38 100 38 Q66 38 64 70Z" fill="#f3c69b" />
      {/* Haare */}
      <path d="M62 76 Q56 24 100 22 Q144 24 138 76 L132 62 L68 62Z" fill="#3a2a22" />
      {/* Gesicht */}
      <g class="bj-eyes">
        <ellipse cx="84" cy="82" rx="4.4" ry={mood === "happy" ? 3 : 5.2} fill="#1d2233" />
        <ellipse cx="116" cy="82" rx="4.4" ry={mood === "happy" ? 3 : 5.2} fill="#1d2233" />
      </g>
      <path d={mood === "sad" ? "M75 74 L91 69 M125 74 L109 69" : "M75 71 Q83 66 91 71 M109 71 Q117 66 125 71"} stroke="#3a2a22" stroke-width="4" stroke-linecap="round" fill="none" />
      <path d="M100 82 L96 93 L103 93" fill="none" stroke="#c98d5f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M100 96 Q92 92 82 99 Q76 101 74 96 Q78 106 90 103 Q97 102 100 99 Q103 102 110 103 Q122 106 126 96 Q124 101 118 99 Q108 92 100 96Z" fill="#3a2a22" />
      <path d={MOUTH[mood]} fill={mood === "happy" ? "#fff" : "none"} stroke="#8e3b3b" stroke-width="2.6" stroke-linecap="round" transform="translate(0 6)" />
      {/* Schirm */}
      <path d="M58 58 Q100 42 142 58 L140 48 Q100 32 60 48Z" fill="#0c4f30" />
      <path d="M58 58 Q100 42 142 58 Q150 66 152 74 Q100 54 48 74 Q50 66 58 58Z" fill="#25b46a" opacity=".88" />
      <path d="M70 58 Q100 48 130 58" stroke="#a8ffd0" stroke-width="2" fill="none" opacity=".6" />
      {/* Fliege */}
      <path d="M100 138 L78 126 L78 150Z M100 138 L122 126 L122 150Z" fill="#b3203a" />
      <circle cx="100" cy="138" r="6" fill="#7d1024" />
    </svg>
  );
}
