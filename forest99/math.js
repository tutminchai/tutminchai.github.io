/* Each group contains a apples. The multiplier b is the number of groups. */
const digits = '零一二三四五六七八九';
export const nine = Array.from({length:9},(_,i)=>i+1);
export const route = [2,1,5,3,4,6,7,8,9].flatMap(a => [1,4,7].map(b=> ({a,b})));
export const facts = ({a,b}) => [0,1,2].map(k=>({a,b:b+k}));
export const key = ({a,b}) => a+'x'+b;
export function zh(n) {
  if(n<10) return digits[n];
  return (n<20?'':digits[Math.floor(n/10)]) + '十' + (n%10?digits[n%10]:'');
}
export function chant({a,b},spoken=false) {
  const p=a*b;
  const join=spoken?'，':'';
  return zh(a)+zh(b)+join+(p<10?'得':p===10?'一':'')+zh(p);
}
export function shuffle(values) {
  const r=values.slice();
  for(let i=r.length-1;i>0;--i){
    const j=Math.floor(Math.random()*(i+1));
    [r[i],r[j]]=[r[j],r[i]];
  }
  return r;
}
export function choices({a,b},amount=3) {
  const p=a*b;
  const near=shuffle([b-1,b+1,b-2,b+2].filter(n=>n>=1 && n<=9)).map(n=>a*n);
  return shuffle([p,...near.slice(0,amount-1)]);
}
export function nextStage(stars,after=-1) {
  for(let i=1;i<=route.length;i++) {
    const k=(after+i)%route.length;
    if(facts(route[k]).some(f=>!stars.has(key(f)))) return k;
  }
  return -1;
}
export function review(stars,tricky,history,number=3) {
  const available=route.flatMap(facts);
  const tough=shuffle(available.filter(f=>tricky.has(key(f))));
  const rest=shuffle(available.filter(f=>stars.has(key(f))&&!tricky.has(key(f))))
    .sort((a,b)=>(history[key(a)]||0)-(history[key(b)]||0));
  return [...tough,...rest].slice(0,number);
}
