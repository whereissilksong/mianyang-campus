// Two small illustrations for the covers of the activity booklet.
export const mealArt=`<svg viewBox="0 0 162 132" aria-hidden="true" fill="none" stroke-linejoin="round">
 <ellipse cx="84" cy="112" rx="65" ry="11" fill="#8c3927" opacity=".19"/>
 <g transform="rotate(-10 89 77)">
 <path d="M15 62 Q9 40 29 36 H133 Q146 36 151 50 L158 99 Q159 111 144 111 H45 Q33 111 30 101Z" fill="#81929c" stroke="#633223" stroke-width="2.2"/>
 <path d="M13 51 Q9 35 28 30 H129 Q144 30 146 40 L157 90 Q159 103 145 103 H40 Q30 103 27 93Z" fill="#e3edf0" stroke="#633223" stroke-width="2.4"/>
 <path d="M26 49 Q22 39 35 39 H66 L78 93 H43 Q37 93 36 88Z M74 39 H126 Q134 39 135 46 L139 61 H79Z M82 69 H141 L146 87 Q147 93 139 93 H87Z" fill="#859da7" stroke="#536b75" stroke-width="2"/>
 <g stroke="#526574" stroke-width="1.6" fill="#fffcef"><path d="M30 76 Q24 72 28 64 Q22 55 32 48 Q35 37 46 38 Q56 30 65 41 Q76 45 74 57 Q83 67 74 77 Q79 87 68 88 L42 88Q32 89 30 76Z"/></g>
 <path stroke="#d9cab0" stroke-width="3" stroke-linecap="round" d="M36 55l2 -3m12 6 1 3m-9 11 4 -1m11 -23 3 1m5 17 2 3m-8 9 4 -2"/>
 <g fill="#38835c" stroke="#24533b" stroke-width="1.6">${[87,99,111,123].map((x,i)=>'<ellipse cx="'+x+'" cy="'+(48+i%2*3)+'" rx="9" ry="10"/>').join('')}</g>
 <path d="M84 49l7 5m6 -11 4 6m11 6 4 -10m9 5 5 -2" stroke="#b8d858" stroke-width="3.5" stroke-linecap="round"/>
 <g fill="#b64224" stroke="#7e3927" stroke-width="1.4">${[89,103,117,131].map((x,i)=>'<rect x="'+x+'" y="'+(64+i%2*7)+'" width="14" height="18" rx="3"/>').join('')}</g>
 <path stroke="#ffab48" stroke-width="6" stroke-linecap="round" d="M93 70l5 1m9 5 2 6m13 -9 1 3m14 0 4 6"/>
 </g>
 <path d="M66 98L128 8M74 100L145 12" stroke="#683126" stroke-width="5.5" stroke-linecap="round"/>
 <path d="M67 98L113 31M75 100L128 34" stroke="#ebb86f" stroke-width="2.8" stroke-linecap="round"/>
 <path d="M31 28q-8 -5 0 -13m19 9q-9 -7 0 -19" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
</svg>`
export const quizArt=`<svg viewBox="0 0 162 132" aria-hidden="true" stroke-linejoin="round" fill="none">
 <ellipse cx="86" cy="115" rx="67" ry="9" fill="#132e58" opacity=".25"/>
 <g transform="translate(8 -4) rotate(-7 80 70)" stroke="#112f52" stroke-width="2.4">
 ${['#ffbc56','#1c968b','#6577c4'].map((color,i)=>`<g transform="translate(${i===1?10:0} ${85-i*19})">
 <rect x="10" y="6" width="119" height="26" rx="5" fill="${color}"/>
 <path d="M23 11H129V27H23Q16 22 23 11Z" fill="#fff5df"/><path d="M28 17H123M28 22H93" stroke="#c5b79a" stroke-width="1.4"/></g>`).join('')}
 <path d="M15 55L31 28H129L137 56H16Z" fill="#7788d6"/>
 <g transform="rotate(18 74 41)"><rect x="43" y="13" width="78" height="79" rx="3" fill="#fff8ea"/>
 <path d="M54 26H111M54 32H94M54 54H102M54 59H113M54 73H105M54 79H88" stroke="#92aac0" stroke-width="2"/>
 <path d="M57 40v6h6v-6Zm17 0v6h6v-6Zm17 0v6h6v-6Z" stroke="#426ba6" stroke-width="1.4"/>
 <path d="M71 41L77 47L89 33M89 67L95 74L113 52" stroke="#d85141" stroke-width="3"/>
 </g><g transform="rotate(32 113 69)">
 <path d="M106 18h13v74l-6.5 16-6.5-16Z" fill="#ffd170"/><path d="M106 28V16Q113 11 119 16V28Z" fill="#ed785d"/>
 <path d="M106 34h13m-13 56h13m-8 13h3"/><path d="M111 39v46" stroke="#fff6dc" stroke-width="3"/></g></g>
</svg>`

