const icons = {
 star:'<path fill="#ffbd25" stroke="#d77713" stroke-width="2.2" d="M18 2.3Q20 .9 21.5 5L25 11.2 32 12.6Q36.5 13.1 33.8 17L28.5 22.6 29.4 30Q29.6 34.7 25.4 32.5L18 29 10.6 32.5Q6.4 34.7 6.6 30L7.5 22.6 2.2 17Q-.5 13.1 4 12.6L11 11.2 14.5 5Q16 1.5 18 2.3Z"/><path stroke="none" fill="#ffe95c" d="M17.9 4 22 12Q25 14 31 14L21 18 25 27 18 23 8 28 12 20 4 15 13 13Z"/><path stroke="#fffce0" stroke-width="2.7" d="M17.8 7 15 12.8"/>',
 sound:'<path fill="currentColor" stroke-width="2" d="M4 13H10L19 5Q20 4 20 6V30Q20 32 18 30L10 23H4Z"/><path d="M25 12Q30 18 25 24M29 7Q38 18 29 29"/>',
 off:'<path fill="currentColor" stroke-width="2" d="M4 13H10L19 5Q20 4 20 6V30Q20 32 18 30L10 23H4Z"/><path d="M25 14 33 22 M33 14 25 22"/>',
 share:'<path d="M10 14H7Q4 14 4 18V29Q4 32 8 32H28Q32 32 32 29V18Q32 14 29 14H26M18 21V3M11 10 18 3 25 10"/>',
 house:'<path fill="currentColor" stroke-width="2" d="M2 17 16 4Q18 2.5 20 4L34 17Q36 19 32 19H30V30Q30 32 28 32H22V21H14V32H8Q6 32 6 30V19H4Q0 19 2 17Z"/>',
 play:'<path stroke="currentColor" stroke-width="3.8" fill="currentColor" d="M9 5Q9 3 12 4.5L31 16Q34 18 31 20L12 31.5Q9 33 9 30Z"/>',
 stop:'<rect x="6" y="6" width="24" height="24" rx="4" fill="currentColor" stroke-width="0"/>',
 map:'<g stroke="#915326" stroke-width="2.1"><path d="M2 10 12 6 23 10 33 6 34 29 23 33 12 29 2 33Z" fill="#ffdb75"/><path fill="#90d265" stroke="none" d="M3 11 11 8V21L3 25ZM24 11 32 8 33 28 24 31Z"/><path d="M12 7V29M23 11V32" opacity=".55"/><path d="M7 28Q6 20 14 21T23 18" stroke-dasharray="2 4"/><path fill="#ff6650" d="M22 20Q14 12 14 9a8 8 0 0 1 16 0Q30 13 22 20Z"/><circle cx="22" cy="9" r="3.2" fill="#fff8da" stroke="none"/></g>',
 book:'<g stroke-width="2" stroke="#215577"><path fill="#49b5d8" d="M18 9Q10 5 1 8V31Q10 29 18 33Q25 29 35 31V8Q27 5 18 9Z"/><path fill="#fff7d8" d="M18 7Q12 2 4 4V27Q12 26 18 30Q24 26 32 27V4Q24 2 18 7Z"/><path d="M18 7V29M8 11 14 12M8 16 14 17M8 21 14 22M22 17 28 16M22 22 28 21" stroke-width="1.7"/><path fill="#ff704c" stroke="#d3522d" stroke-width="1.2" d="M23 5V13L25.5 11 28 13V4Z"/></g>',
 replay:'<path d="M6 15A13 13 0 1 1 8 26M5 6V16H15" stroke-width="4"/>',
 check:'<path stroke-width="5" d="M5 18 14 27 31 9"/>',
 bulb:'<path stroke-width="2.5" fill="#ffdd5a" d="M12 24Q12 22 9 19A12 12 0 1 1 27 19Q24 22 24 24Z"/><path stroke-width="2.7" d="M13 28H23M15 32H21M18 23V16L14 13M18 16 22 13"/>',
 close:'<path d="M7 7 29 29M29 7 7 29" stroke-width="4.5"/>'
};
export function icon(name,part='') {
  return '<svg class="icon i-'+name+' '+part+'" viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.2">'+icons[name]+'</svg>';
}
