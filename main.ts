import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:J='/output'}=process.env;
const V={e:'#VALUE!'},D={e:'#DIV/0!'},R={e:'#REF!'},N={e:'#NAME?'},A={e:'#N/A'},U={e:'#NUM!'},C={e:'#CIRC!'};
const e=v=>v&&v.e,fin=x=>isFinite(x)?x:U;
const P=s=>{
const K=/(?:(\d+\.?\d*)|("[^"]*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z]+)|(<>|<=|>=|[-+*/^&=<>%(),]))/gy,t=[...s.matchAll(K)];let i=0;
const o=v=>t[i]?.[5]==v;
const b=(n,x)=>()=>{let a=n();while(t[i]&&x.includes(t[i][5]))a=[t[i++][5],a,n()];return a};
const pr=()=>{
const x=t[i++];
if(x[1])return['l',+x[1]];
if(x[2])return['l',x[2].slice(1,-1)];
if(x[3]){const[p,q=p]=x[3].replaceAll('$','').split(':').map(y=>[y.charCodeAt()-64,+y.slice(1)]);return['g',[p[0],p[1],q[0],q[1]],p==q]}
if(x[4]){const w=x[4].toUpperCase(),a=[];if(!o('('))return['l',{TRUE:true,FALSE:false}[w]??N];for(i++;!o(')');a.push(cm()),o(',')&&i++);i++;return['f',w,a]}
const z=cm();i++;return z;
};
const un=()=>{let a=o('-')||o('+')?['n',t[i++][5],un()]:pr();for(;o('%');i++)a=['p',a];return a};
const cm=b(b(b(b(b(un,'^'),'*/'),'+-'),'&'),'<=<>=');
return cm();
}
const W=text=>{
const M=[],L=[],S=[];
for(const l of text.trim().split('\n')){
const[f,s]=l.split('\t'),c=f.charCodeAt()-64,r=+f.slice(1),x={};
if(s[0]=='='){x.a=P(s.slice(1));L.push([f,c,r])}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:!isNaN(+s)?+s:s;
M[r*32+c]=x;
}
const G=(c,r)=>{const x=M[r*32+c];if(!x)return null;if(x.v!=null)return x.v;if(x.y)return C;let i=S.indexOf(x);if(~i){while(i<S.length)S[i++].y=1;return C}S.push(x);try{x.v=ev(x.a)??0}catch(v){x.v=e(v)?v:V}S.pop();return x.v};
const TN=v=>{
if(typeof v=='number')return v;
if(v==null)return 0;
if(e(v))throw v;
if(typeof v=='boolean')return+v;
const m=/^\s*([+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?)\s*(%?)\s*$/i.exec(v);
if(!m)throw V;
return+m[1]/(m[4]?100:1);
};
const TT=v=>{if(e(v))throw v;return typeof v=='string'?v:v==null?'':typeof v=='boolean'?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15)};
const TB=v=>{if(typeof v=='boolean')return v;if(e(v))throw v;if(typeof v!='string')return!!v;return{TRUE:1,FALSE:0}[v.toUpperCase()]??(()=>{throw V})()};
const ky=(v,t)=>v==null?(typeof t=='number'?[0,0]:typeof t=='string'?[1,'']:[2,0]):typeof v=='number'?[0,v]:typeof v=='string'?[1,v.toLowerCase()]:[2,+v];
const od=(a,b)=>{const x=ky(a,b),y=ky(b,a);return x[0]-y[0]||(x[1]<y[1]?-1:x[1]>y[1]?1:0)};
const rc=n=>n[0]=='g'?n[1]:null;
const al=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(G(c,r));return o};
const nm=a=>{const o=[];for(const n of a){const q=rc(n);for(const v of q?al(q):[TN(ev(n))]){if(e(v))throw v;if(typeof v=='number')o.push(v)}}return o};
const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(e(x)||typeof x!=typeof v)continue;const o=od(x,v);if(!t){if(!o)return k}else{if(t*o>0)break;f=k}}return f};
const cg=(a,l,h)=>a.length<l||a.length>h,Z=a=>~~TN(ev(a)),mm=(a,f)=>{const x=nm(a);return x.length?f(...x):0};
const lu=(a,l,h)=>{if(cg(a,l,h))throw V;const v=ev(a[0]);if(e(v))throw v;if(v==null)throw A;const q=rc(a[1]);if(!q)throw V;return[v,q]};
const FN={
SUM:a=>fin(nm(a).reduce((s,v)=>s+v,0)),
AVERAGE:a=>{const x=nm(a);return x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):D},
MIN:a=>mm(a,Math.min),
MAX:a=>mm(a,Math.max),
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q)n+=al(q).filter(v=>typeof v=='number').length;else try{const v=ev(x);if(v==+v)n++}catch{}}return n},
IF:a=>{if(cg(a,2,3))throw V;return TB(ev(a[0]))?ev(a[1]):a[2]?ev(a[2]):false},
VLOOKUP:a=>{const[v,q]=lu(a,3,4);const c=Z(a[2]);const p=a[3]?TB(ev(a[3])):true;if(c<1)throw V;if(c>q[2]-q[0]+1)throw R;const k=lk(v,al([q[0],q[1],q[0],q[3]]),p?1:0);if(k<0)throw A;return G(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(cg(a,2,3))throw V;const q=rc(a[0]);if(!q)throw V;let r=Z(a[1]),c=1;if(a[2])c=Z(a[2]);else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)throw V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)throw R;return G(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{const[v,q]=lu(a,2,3);const t=a[2]?Math.sign(Z(a[2])):1;if(q[1]!=q[3]&&q[0]!=q[2])throw A;const k=lk(v,al(q),t);if(k<0)throw A;return k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?al(q):[ev(x)])s+=TT(v)}return s},
LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
LEN:a=>{if(cg(a,1,1))throw V;return TT(ev(a[0])).length},
DATE:a=>{if(cg(a,3,3))throw V;const p=a.map(Z);const s=new Date(0).setUTCFullYear(p[0],p[1]-1,p[2])/864e5+25569;if(s<61||s>2958465)throw U;return s},
YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)
};
const sd=(a,l)=>{if(cg(a,1,2))throw V;const t=TT(ev(a[0]));const n=a[1]?Z(a[1]):1;if(n<0)throw V;return l?t.slice(0,n):n?t.slice(-n):''}
const pt=(a,k)=>{if(cg(a,1,1))throw V;const n=Z(a[0]);if(n<61||n>2958465)throw U;const w=new Date((n-25569)*864e5);return w['getUTC'+['FullYear','Month','Date'][k]]()+(k==1)}
const bn=(op,a,b)=>{
if(op=='&')return TT(a)+TT(b);
if('=<>'.includes(op[0])){if(e(b))throw b;const o=od(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}
const x=TN(a),y=TN(b);
if(op!='^')return{'+':fin(x+y),'-':fin(x-y),'*':fin(x*y),'/':y==0?D:fin(x/y)}[op];
if(x==0&&y<=0)throw y?D:U;
const p=x**y;
if(p!==p)throw U;
return fin(p);
}
const ev=n=>{
const k=n[0];
if(k=='l')return n[1];
if(k=='g')return n[2]?G(n[1][0],n[1][1]):V;
if(k=='n'){const v=ev(n[2]);return n[1]=='+'?v:-TN(v)||0}
if(k=='p')return TN(ev(n[1]))/100;
if(k=='f')return(FN[n[1]]||(_=>N))(n[2]);
const a=ev(n[1]);
return e(a)?a:bn(n[0],a,ev(n[2]));
}
const fm=v=>e(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?'"'+v+'"':v;
return L.map(([f,c,r])=>`${f}\t${fm(G(c,r))}\n`).join('');
}
readdirSync(I).forEach(id=>{const o=J+'/'+id,i=I+'/'+id;mkdirSync(o,{recursive:true});writeFileSync(o+'/values.txt',W(readFileSync(i+'/workbook.txt','utf8')))})
