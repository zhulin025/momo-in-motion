/* The hanging sun. Character coordinates are traced in the upright 2752 x 3669 reference plane. */
(function(root){
'use strict'
const Path=window.Path2D;
const {PI,cos,sin,min,max,abs,sqrt,atan2,pow}=Math,TAU=2*PI,ink='#272128';
const paper='#fff7e3',clamp=(n,a=0,b=1)=>max(a,min(b,n)),mix=(a,b,t)=>a+(b-a)*t
const ramp=(t,a,b)=>clamp((t-a)/(b-a)),smooth=(t,a,b)=>{let u=ramp(t,a,b);return u*u*(3-2*u)}
const pulse=(t,a,d)=>t>a&&t<a+d?sin(PI*(t-a)/d)**2:0
const easeArc=u=>4*u*(1-u)
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function canvas(w,h){w=Math.ceil(w);h=Math.ceil(h);
 let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function rgb(s){let n=parseInt(s.slice(1),16);return [n>>16,(n>>8)&255,n&255]}
function tint(a,b,t){let x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(mix(v,y[i],t)).toString(16).padStart(2,'0')).join('')}
function makeTheatre(res=1){
const cache=new Map(),colors={},impact={},effects=[],notes=[60,62,64,67,69,72,74,76,79,81,79,76,74,72,69]
let c,base=1,pose={}
function save(){c.save()}function end(){c.restore()}
function at(x,y,a=0,s=1,h=s){save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||h!==1)c.scale(s,h)}
function around(x,y,a=0,s=1,h=s){at(x,y,a,s,h);c.translate(-x,-y)}
function alpha(v){c.globalAlpha*=clamp(v)}
function dot(x,y,r,col,h=r,ang=0){c.beginPath();c.ellipse(x,y,r,h,ang,0,TAU);c.fillStyle=col;c.fill()}
function grad(x,y,u,v,...a){let g=c.createLinearGradient(x,y,u,v);a.forEach((s,i)=>g.addColorStop(i/(a.length-1),s));return g}
function path(p,fill,stroke,w=1){if(typeof p==='string')p=new Path(p);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.lineJoin=c.lineCap='round';c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}return p}
function line(p,col,w){path(p,null,col,w)}
function shadow(r,x,y,col='#24123a4a'){c.shadowColor=col;c.shadowBlur=r*base;c.shadowOffsetX=x*base;c.shadowOffsetY=y*base}
function noShade(){c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetX=0;c.shadowOffsetY=0}
function sprite(id,b,draw,scale=res){
 let o=cache.get(id)
 if(!o){
  let [x,y,w,h]=b,img=canvas(w*scale,h*scale),prev=c,old=base
  c=img.getContext('2d');base=scale;c.scale(scale,scale);c.translate(-x,-y);draw();c=prev;base=old
  cache.set(id,o={img,x,y,w:img.width/scale,h:img.height/scale})
 }
 c.drawImage(o.img,o.x,o.y,o.w,o.h)
}
function clear(id){for(let k of cache.keys())if(k.startsWith(id))cache.delete(k)}
// Paper pulp, tiny fibers and sponge marks, drawn once per surface.
function grain(box,strength=1,seed=10){
 let [x,y,w,h]=box,R=random(seed),count=w*h
 for(let i=0;i<count*.026;i++){
  let f=R();c.fillStyle=R()<.52?'rgba(55,25,37,'+(.091*strength*f)+')':'rgba(255,255,245,'+(.144*strength*f)+')'
  c.fillRect(x+R()*w,y+R()*h,.58+R()*1.87,.5+R()*1.77)
 }
 for(let i=0;i<count*.0018;i++){
  let a=x+R()*w,b=y+R()*h
  c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+2,b+1,a+R()*10-5,b+R()*9-4);c.lineWidth=R()*1.3;c.strokeStyle=R()<.55?'#fffef242':'#4b273019';c.stroke()
 }
}
function deckle(p,box,intensity=1,seed=18){save();c.clip(p);grain(box,intensity,seed);end()}
// Broad, irregular wax strokes held inside the child's outline.
function wax(d,box,col,n=1,angle=-.34){
 let [x,y,w,h]=box,R=random(423+n*19),p=path(d,grad(x,y,x+w*.25,y+h,tint(col,'#fff8d1',.22),col,tint(col,'#b04a30',.09)))
 save();c.clip(p)
 let m=Math.hypot(w,h)
 at(x+w/2,y+h/2,angle)
 for(let i=-m*.5;i<m*.55;i+=5+12*R()){
  let z=R(),th=4+22*R()
  line('M'+(-m/2)+' '+i+' q'+m/2+' '+(z-.5)*47+' '+m+' '+(R()-.5)*52,R()>.36?'#fffce226':'#a228250f',th)
  for(let j=0;j<5;j++)line('M'+(-m/2)+' '+(i+R()*th)+' l'+m+' '+(R()-.5)*42,R()>.3?'#fff5ca41':'#68332613',R()*3)
 }
 end();grain(box,1.65,n);end()
}
function pen(p,w=22){
 line(p,ink,w);save();c.translate(-1.8,2);line(p,'#22182076',w*.94);end()
}
const sunDisk='M1084 925 C1476 873 1781 1094 1931 1447 Q2056 1726 1997 2113 C1945 2447 1711 2769 1397 2837 Q1206 2881 1002 2858 C670 2809 391 2544 300 2212 Q235 1947 319 1632 C423 1265 719 974 1084 925Z'
const rays=[
 [1138,1054,'M1010 1065 L994 678 Q1111 669 1257 672 L1279 1052Z','#ffca21'],
 [1366,1100,'M1232 1056 L1360 661 L1439 657 L1648 716 L1503 1153Z','#ffdb31'],
 [1696,1290,'M1571 1201 L1888 836 L2109 999 L1805 1379Z','#a9d86c'],
 [1894,1510,'M1825 1372 Q2021 1255 2137 1179 Q2264 1349 2326 1496 L1968 1662Z','#87c761'],
 [1935,1864,'M1921 1711 Q2163 1644 2383 1608 L2420 1935 Q2186 1951 1947 2027Z','#ffe047'],
 [1644,2533,'M1534 2651 L1717 2426 Q1905 2616 2025 2761 L1849 3046 Q1721 2843 1534 2651Z','#ffd131'],
 [1365,2657,'M1290 2692 L1425 2614 Q1602 3017 1612 3113 L1556 3173 L1502 3086 L1389 3314 Z','#a2d76a'],
 [1211,2645,'M1111 2606 L1324 2692 L1177 3455 L1132 3445 L1052 3302 L921 3379 Q1013 2951 1111 2606Z','#7bbd57'],
 [946,2679,'M831 2579 L1057 2778 L791 3154 Q680 3067 577 2949Z','#ffcc20'],
 [644,2534,'M557 2427 L731 2632 L435 2917 L277 2716Z','#ffde38'],
 [478,2280,'M398 2187 L572 2375 L251 2623 Q138 2492 111 2416Z','#ffd121'],
 [398,2074,'M371 1985 L439 2185 L114 2307 L52 2113Z','#ffe445'],
 [426,1806,'M402 1706 Q445 1810 454 1898 Q280 1972 115 1992 L44 1782 Q256 1776 402 1706Z','#ffd323'],
 [454,1642,'M493 1585 L408 1746 L14 1594 L108 1401Z','#ffc623'],
 [563,1443,'M632 1318 L495 1572 L240 1458 L357 1174Z','#ffdf41'],
 [678,1215,'M585 1309 L375 1053 L557 868 Q702 993 787 1139Z','#ffcb20'],
 [868,1106,'M777 1142 L710 806 Q847 782 975 768 L1002 1061Z','#ffe451']
]
function ray(i,flutter,kick){
 let [x,y,d,co]=rays[i],id='ray'+i+'-',col=colors['ray'+i]||co
 let vals=d.match(/\d+/g).map(Number),xs=vals.filter((_,i)=>i%2===0),ys=vals.filter((_,i)=>i%2),b=[min(...xs)-68,min(...ys)-64,max(...xs)-min(...xs)+165,max(...ys)-min(...ys)+167]
 let tx=xs.reduce((a,b)=>a+b)/xs.length,ty=ys.reduce((a,b)=>a+b)/ys.length,dist=Math.hypot(tx-x,ty-y)
 let u=(tx-x)/dist,v=(ty-y)/dist,l=i===6||i===7?710:395
 let rot=atan2(v,u)
 around(x,y,flutter+.074*kick);around(x,y,rot,1+.14*kick,1);around(x,y,-rot)
 sprite(id+col,b,()=>{
  let g=c.createLinearGradient(x,y,x+u*l,y+v*l)
  let shade=tint(col,'#874d13',.19)
  let stops=i%3===0?[[0,col],[.24,tint(col,'#fff9c6',.16)],[.34,shade],[.4,tint(col,'#714113',.11)],[.82,col],[1,tint(col,'#ffffdf',.23)]]:[[0,shade],[.14,col],[.42,tint(col,'#fff6a1',.2)],[.78,col],[.94,i%3===1?shade:col],[1,tint(col,'#fffece',.24)]]
  for(let [k,v] of stops)g.addColorStop(k,v)
  shadow(26,12,26,'#34221b68');let p=path(d,g);noShade()
  line(p,'#fffcd853',3.5)
  if(i===6){path('M1501 3085L1596 3027L1611 3111L1560 3191Z','#d5ec8666');line('M1501 3085L1596 3027','#64613450',3)}
  deckle(p,b,1.4,i+29)
 },res*.46)
 end();end();end()
}
function disk(){
 sprite('disk',[134,818,2060,2240],()=>{
  shadow(65,26,68,'#16203d6f')
  let p=path(sunDisk,grad(600,1010,1380,2810,'#fffcf1','#fff8e9','#f9ecd4'),'#fffded',5);noShade()
  deckle(p,[232,877,1820,2014],.83)
  save();c.clip(p);line('M273 1618 Q732 1863 1114 1902 T2002 1935','#d5b9a92d',4);c.translate(0,-6);line('M273 1618 Q732 1863 1114 1902 T2002 1935','#ffffffaa',5);end()
 },res*.47)
}
const face='M1019 1806 C975 1740 947 1627 968 1539 Q976 1468 1013 1432 L1085 1358 Q1109 1326 1192 1322 C1292 1312 1351 1337 1392 1372 Q1486 1446 1516 1500 Q1565 1604 1529 1664 C1486 1727 1462 1806 1347 1837 Q1276 1868 1243 1868 L1137 1879 Q1039 1854 994 1808'
const shirt='M1187 1899 Q1112 1845 1125 1947 L1125 2056 Q1138 2186 1174 2274 L1210 2346 L1346 2339 L1422 2341 Q1402 2339 1394 2258 Q1373 2116 1334 1988 L1319 1879'
const gloveL='M736 2057 Q771 2026 785 2004 Q812 1981 826 2016 Q818 2118 831 2157 Q849 2163 860 2231 Q856 2307 809 2311 Q755 2315 753 2225 L736 2057'
const gloveR='M1676 1988 Q1715 1890 1795 1922 Q1836 1940 1901 2023 Q1930 2099 1880 2101 Q1771 2126 1705 2078 L1676 1988'
const bootA='M1427 2337 Q1545 2247 1607 2248 Q1635 2300 1630 2451 Q1585 2464 1482 2531 Q1412 2575 1396 2515 Q1355 2423 1411 2338'
const bootB='M1698 2173 Q1786 2205 1842 2283 Q1856 2361 1817 2394 Q1771 2417 1701 2416 Q1666 2228 1698 2173'
const defs={
 face:[face,[938,1294,631,614],'#ffc656'],body:[shirt,[1097,1842,351,526],'#ff614f'],
 left:[gloveL,[712,1968,176,368],'#ffae61'],right:[gloveR,[1647,1890,297,243],'#ffae61'],
 boot:[bootA,[1342,2220,321,367],'#40b8dc'],tip:[bootB,[1649,2145,225,296],'#42ccc0']
}
function paint(name,k){
 if(k<=0)return
 let [d,b,col]=defs[name];col=colors[name]||col
 save();if(k<1){let [x,y,w,h]=b;c.beginPath();c.arc(x+w*.48,y+h*.52,Math.hypot(w,h)*.64*k,0,TAU);c.clip()}
 sprite('fill-'+name+col,b,()=>wax(d,b,col,name.length),res*.53)
 end()
}

function eye(side,shut,lookX,lookY){
 let x=side?1314:1158,y=side?1553:1594
 let d=side?'M1301 1658 Q1254 1625 1269 1490 Q1279 1450 1302 1451 Q1350 1467 1372 1527 Q1377 1543 1353 1567 Q1337 1585 1352 1637 Q1333 1649 1301 1658':'M1166 1692 L1125 1674 Q1072 1609 1077 1522 Q1087 1460 1153 1465 Q1231 1460 1236 1517 L1240 1641 Q1245 1660 1222 1690 Q1192 1763 1172 1737 L1150 1693'
 if(shut>.87){pen(side?'M1269 1552 Q1310 1595 1364 1530':'M1085 1592 Q1152 1647 1228 1587',21);return}
 around(x,y,0,1,1-shut)
 path(d,'#fffdf5');pen(d,20)
 let px=side?1312+lookX*22:1158+lookX*46,py=y-13+lookY*(side?32:43)
 dot(px,py,side?12:10,ink,side?10:14,.18);end()
}
function head(t,p,k,star){
 let a=p.ha
 around(1192,1872,a)
 around(954,1444,.13*sin(t*5)+p.bend)
 pen('M962 1454 L918 1401 L888 1124 M902 1251 Q833 1197 889 1144 Q961 1091 1023 1192 Q1073 1224 978 1297 Q920 1329 853 1272 M908 1409 Q849 1410 882 1341 Q903 1311 1007 1323 Q995 1402 916 1410 M913 1396 L940 1394',22)
 end();around(1213,1322,.107*sin(t*5-.9)+p.bend)
 pen('M1218 1318 L1218 1170 Q1212 1085 1190 1050 Q1174 1100 1195 1171 L1184 1186 Q1266 1169 1315 1115 Q1325 1084 1271 1023 M1203 1316 L1171 1273 Q1193 1247 1221 1246 L1256 1262 Q1267 1243 1234 1246 Q1248 1189 1332 1213 L1352 1259 Q1288 1333 1203 1316',23)
 end()
 paint('face',k)
 pen(face,21)
 if(k>.65){save();alpha((k-.65)/.35)
 sprite('rouge',[985,1580,550,216],()=>{
  for(let [x,y,r] of [[1056,1714,53],[1471,1640,46]]){
   let rr=random(244)
   dot(x,y,r,'#ff715a91',r*.75,-.35)
   for(let j=0;j<16;j++){let f=rr()*r*1.45-r*.77
    line('M'+(x+f-5)+' '+(y+rr()*23+12)+' l'+(rr()*11+14)+' '+(-rr()*29-22),'#fa563d64',rr()*11+5)}
  }
 },res*.54);end()}
 let dx=star.x-1230,dy=star.y-1580,lookX=clamp(dx/410,-1,1),lookY=clamp(dy/620,-1,1)
 eye(0,max(p.shut,p.wink),lookX,lookY);eye(1,p.shut,lookX,lookY)
 let joy=p.joy
 if(joy>.02){let m=joy*111;let mouth='M1145 1813 C1181 1805 1243 1849 1292 1815 Q1371 1733 1427 1632 Q'+(1401+m*.08)+' '+(1752+m*.71)+' 1301 '+(1816+m*.43)+' Q1229 '+(1835+.61*m)+' 1145 1813Z'
 path(mouth,'#4c2628')
 save();c.clip(new Path(mouth));dot(1342,1848,63,'#fb7765',32,-.54);end();pen(mouth,13)}
 pen('M1145 1813 C1181 1805 1243 1849 1292 1815 Q1371 1733 1427 1632',24)
 end()
}
// Elbows, wrists and fingertips share the same pivots for drawing and catching.
function armPoint(p,r,pt){
 const a=r?p.ra:p.la,b=r?p.rh:p.lh
 const wrist=r?turn(pt,1684,2004,b):turn(pt,840,2151,b)
 const forearm=r?turn(wrist,1520,2082,p.re):turn(wrist,978,2121,p.le)
 const shoulder=r?turn(forearm,1363,2109,a):turn(forearm,1125,2062,a)
 return turn(shoulder,1234,2262,p.tilt)
}
function hand(isR,t,p,k){
 let r=isR,a=r?p.ra:p.la,b=r?p.rh:p.lh,px=r?1363:1125,py=r?2109:2062,wx=r?1684:840,wy=r?2004:2151
 around(px,py,a)
 pen(r?'M1363 2109 Q1440 2105 1520 2082':'M1125 2062 Q1034 2112 978 2121',23)
 around(r?1520:978,r?2082:2121,r?p.re:p.le)
 pen(r?'M1520 2082 Q1601 2059 1684 2004':'M978 2121 Q913 2126 840 2151',23)
 around(wx,wy,b)
 let name=r?'right':'left';paint(name,k);pen(defs[name][0],23)
 const fingers=r?[[1708,1967,'Q1637 1916 1655 1873'],[1754,1935,'Q1728 1770 1719 1667'],[1791,1918,'Q1822 1781 1865 1656'],[1848,1962,'Q1887 1891 1932 1846'],[1884,2039,'L1983 2003'],[1889,2070,'Q1922 2094 2005 2091']]:
 [[736,2058,'C691 2031 684 1981 645 2004'],[728,2095,'Q612 2060 531 2052'],[735,2146,'Q642 2110 530 2119'],[729,2217,'Q661 2201 575 2200'],[774,2293,'Q618 2319 586 2274'],[799,2312,'C723 2312 689 2395 563 2383']]
 fingers.forEach(([x,y,d],i)=>{around(x,y,(.025+.15*(r?p.wr:p.wl))*sin(13*t+i*1.16));pen('M'+x+' '+y+' '+d,23+i%3);end()})
 end();end();end()
}
// The two small strokes under the shirt form the second leg.
const slipper='M1214 2492 Q1168 2488 1090 2530 Q1044 2564 1087 2611 Q1152 2641 1254 2608 L1287 2582 Q1281 2527 1267 2498 Z'
function feet(t,p,k){
 around(1225,2339,p.stride)
 pen('M1225 2339 L1249 2421 Q1252 2467 1216 2497 M1365 2520 L1356 2551',22)
 around(1216,2497,p.heel)
 if(k>0){
  save();alpha(k)
  sprite('fill-boot-back'+(colors.boot||''),[1040,2460,291,205],()=>wax(slipper,[1040,2460,291,205],colors.boot||defs.boot[2],4),res*.55)
  end()
 }
 pen(slipper,22);pen('M1073 2573 Q1127 2613 1280 2569',13)
 end();end()
 around(1413,2337,p.leg)
 paint('boot',k);pen(bootA,25)
 pen('M1620 2212 L1608 2246 Q1635 2321 1639 2497',24)
 around(1687,2332,p.ankle)
 paint('tip',k);pen(bootB,26);pen('M1819 2319 L1810 2374',19);end();end()
 around(1216,2493,-p.leg*.67)
 pen('M1216 2497 Q1214 2567 1235 2624 M1365 2520 L1356 2551',22)
 end()
}
function body(t,p,star){
 let k=(a)=>p.live?1:smooth(t,a,a+.61)
 around(1234,2262,p.tilt)
 hand(true,t,p,k(3.84));hand(false,t,p,k(5.92))
 feet(t,p,k(7.88))
 paint('body',k(6.45));pen(shirt,26)
 pen('M1194 1995 l3 -1 M1236 1972 l16 -20 M1281 2009 l5 -24 M1241 2043 l14 -21 M1293 2093 l10 -23 M1231 2114 l-2 -14 M1256 2179 l16 -29 M1323 2205 l-5 -22 M1213 2337 l11 -15',23)
 head(t,p,k(4.31),star);end()
}
function cord(x,y,rot){
 at(x,y,rot)
 sprite('cord',[-77,-760,147,810],()=>{
  let R=random(43)
  shadow(9,5,6,'#4e233b70')
  line('M-6 0 Q-51 -232 -31 -428 T13 -739','#e28583',31)
  line('M7 -2 Q-23 -197 -4 -403 T40 -739','#f79b91',31);noShade()
  for(let j=0;j<2;j++){
   for(let z=702;z>0;z-=1.45){
    let tx=-32*sin(z*.0053)-6+j*25
    for(let i=0;i<4;i++){
     let k=R(),l=(k-.5)*44
     let col=k<.28?'#ffcabbba':k<.5?'#ffaea5b0':k<.87?'#ec807b9a':'#ad435575'
     c.strokeStyle=col;c.lineWidth=R()*2+.55;c.beginPath();c.moveTo(tx+(k-.5)*11,-z);c.lineTo(tx+l,-z-R()*9);c.stroke()
    }
   }
  }
  dot(2,-1,26,'#f79990',19)
  for(let i=0;i<220;i++){let a=R()*TAU;line('M-1 -6 l'+(cos(a)*(26+R()*15))+' '+(sin(a)*(14+R()*18)),R()<.6?'#ffb6a786':'#ec756d62',R()*3+.6)}
 },res*1.25)
 end()
}
function turn(u,x,y,a){let h=u.x-x,v=u.y-y;return {x:x+h*cos(a)-v*sin(a),y:y+h*sin(a)+v*cos(a)}}
function palm(p,r){
 return armPoint(p,r,r?{x:1763,y:1743}:{x:650,y:1922})
}
function contact(p,part){
 if(part!=='shoe')return armPoint(p,part==='right',part==='right'?{x:1778,y:1990}:{x:772,y:2154})
 let pt=turn(turn({x:1750,y:2278},1687,2332,p.ankle),1413,2337,p.leg)
 return turn(pt,1234,2262,p.tilt)
}
function inPicture(u,x,y){
 const dx=x-u.x,dy=y-u.y
 return {x:1023+(dx*cos(u.a)+dy*sin(u.a))/u.s,y:1173+(-dx*sin(u.a)+dy*cos(u.a))/u.s}
}
function project(u,pt){
  let v=turn(pt,1023,1173,u.a)
  return {x:u.x+(v.x-1023)*u.s,y:u.y+(v.y-1173)*u.s}
}
function solve(t,live,props){
 const beat=TAU*t,go=live?0:smooth(t,11.5,12.8)*(1-smooth(t,17.5,19.5))
 let wl=pulse(t,5.48,1.38)+pulse(t,14,1.44)+pulse(t,22,1.62),wr=pulse(t,3.54,1.19)+pulse(t,9.5,1.22)+pulse(t,17.38,1.6)
 let step=go*sin(beat),bob=go*cos(beat*2),joy=pulse(t,4,1.32)+pulse(t,10,1.74)+pulse(t,19.5,2)
 if(live){wl=props.waveL||0;wr=props.waveR||0;joy=max(wl,wr,props.happy||0);step=props.dance||0}
 let shut=live?0:1-smooth(t,1.15,1.55)+1-smooth(t,1.99,2.24)-1+smooth(t,1.65,1.89)
 for(const b of [3.14,5.4,8.5,11,13.5,16.2,19.6,21.82])shut=max(shut,pulse(t,b,.24))
 let kick=live?(props.kick||0):0
 if(live){
  const rhythm=props.rhythm||0
  bob=-(props.bounce||0)*1.8-rhythm*.78
  wr+=.25*rhythm
  wl+=.24*rhythm
  joy=max(joy,.44*kick)
 }
 // A springy opposite step keeps the paper figure balanced as it reaches out.
 const gentle=live&&!props.quiet&&!props.still
 const march=gentle?sin(t*4.18)*(.24+(props.game ? .31 : 0)):0
 const skip=clamp(march+step*.83,-1,1)
 const lean=clamp(wr-wl,-1,1)
 if(gentle){
  bob-=.5*abs(march)+.16*abs(skip)
  shut=max(shut,pulse(t%4.6,2.8,.21))
 }
 let swing=.036*sin(PI*t*.8)+go*.054*sin(PI*t*2)+(.09*(props.swing||0))
 return {live,wl,wr,shut,joy,tilt:.037*sin(beat*.5)+step*.099+lean*.084,ha:.056*sin(beat*.5+.43)+step*.136+(.088*wr-.08*wl)+.033*joy,
  wink:live?(props.wink||0):pulse(t,22.55,.68),bend:.065*step-.08*joy,ra:.075*sin(beat*.5)-.39*wr-.22*step+.27*skip,
  re:-.067*sin(beat+.4)-.52*wr-.27*max(0,-skip),
  rh:.066*cos(beat)+wr*(.34*sin(t*13)+.31)+.19*step,
  la:.082*sin(beat*.5+.4)+wl*.46-.17*step+.21*skip,
  le:.063*sin(beat)+.61*wl+.28*max(0,skip),
  lh:.087*cos(beat*.5)+wl*(.04+.34*sin(13*t))-.13*step,
  stride:.11*sin(beat*.5)+.71*skip+.65*kick+.28*wr,
  heel:.18*sin(beat)+.34*skip+.32*kick,
  leg:.091*sin(beat+.81)+.53*skip-.29*pulse(t,7.61,1.08)-.09*joy-.77*kick,
  ankle:-.39*kick+.16*sin(beat+.42)+.16*bob+.15*wl-.25*skip,
  swing,go,bob,step}
}
function starShape(r,n=5){
 let p=new Path()
 for(let i=0;i<2*n;i++){
  let a=PI*i/n-PI*.5,s=r*(i%2?.54:1)
  p[i?'lineTo':'moveTo'](s*cos(a),s*sin(a))
 }p.closePath();return p
}
const love='M0 41 C-120 -32 -28 -76 0 -33 C34 -80 112 -29 0 41Z'
function starArt(size,friend=false,red=false,blink=false){
 save();c.scale(size/60,size/60)
 sprite('spark'+friend+red,[-84,-84,176,181],()=>{
  shadow(8,4,9,red?'#8d222978':'#64291362')
  let d=red?new Path(love):starShape(58)
  path(d,red?grad(-32,-52,17,46,'#ff9396','#ff5f65','#e43749'):grad(-29,-52,25,60,'#fff38c','#ffcf31','#ff9821'),red?'#ffaaa0':'#ffe484',6)
  noShade();deckle(d,[-60,-60,120,120],2.7);line(d,red?'#ff8277':'#fff397',1.7)
  if(friend){
   dot(-22,7,7,'#fa7265',4.6,-.25);dot(22,7,7,'#fa7265',4.6,.25)
   line('M-6 6 Q0 14 6 6',ink,3)
  }
 },res*1.32)
 if(friend){
  for(let x of [-15,15])if(blink)line('M'+(x-5)+' 0 q5 6 10 0',ink,3.6);else dot(x,-1,3.2,ink,5.6)
 }
 end()
}
function cross(x,y,k,a=0,col='#fff7c9'){
 at(x,y,a,k/10)
 path('M0 -14 Q1 -2 10 0 Q1 2 0 14 Q-1 2 -10 0 Q-1 -2 0 -14Z',col)
 end()
}
function cloud(id,x,y,s,col,facing=1,angle=0){
 at(x,y,angle,s*facing,s)
 sprite('cloud'+id+col,[-45,-65,784,597],()=>{
  let d='M0 459 L0 88 C0 19 119 -1 177 92 Q267 17 328 127 C391 119 449 152 465 223 Q584 170 621 284 Q703 286 696 412 L690 470Z'
  shadow(16,4,13,'#19234064')
  let p=path(d,grad(150,55,180,417,tint(col,'#ffffff',.18),col,tint(col,'#5d6597',.11)),tint(col,'#ffffff',.28),3);noShade()
  deckle(p,[0,0,718,470],1.45)
  c.setLineDash([9,10]);line('M16 97 C12 38 113 14 173 116 Q263 38 316 145 Q426 130 451 246 Q570 194 606 302 Q692 296 679 421','#63628035',4.5)
  c.translate(-1,-2);line('M16 97 C12 38 113 14 173 116 Q263 38 316 145 Q426 130 451 246 Q570 194 606 302 Q692 296 679 421','#fff9e4cf',3.4)
 },res*.95)
 end()
}
const seaLevel=PaperSea.level,surface=PaperSea.sheet
function layer(s,j){
 const k=s.scale,l=s.layers[j],left=540-s.w/2-50,right=540+s.w/2+50
 const sheetColor=s.game&&s.game.round===2?['#6369ae','#369cb4','#9ae3da','#5465aa']:['#939bd6','#4cc3ca','#ffefcc','#6c9dda']
 const col=colors['sea'+j]||sheetColor[j],p=new Path(),seam=new Path(),step=l.pitch/12
 let x=l.dx+Math.floor((left-l.dx)/step)*step
 p.moveTo(x,surface(s,x,j));seam.moveTo(x,surface(s,x,j))
 for(;x<=right;){
  const end=x+step,y1=surface(s,x+step*.5,j),y2=surface(s,end,j)
  const cy=2*y1-(surface(s,x,j)+y2)/2
  p.quadraticCurveTo(x+step*.5,cy,end,y2)
  seam.quadraticCurveTo(x+step*.5,cy,end,y2)
  x=end
 }
 const bottom=720+s.h/2+80
 p.lineTo(x,bottom);p.lineTo(left-64,bottom);p.closePath()
 save()
 shadow(13,0,-4,'#172c573d')
 path(p,grad(0,l.y-156,0,l.y+312,tint(col,'#ffffff',.32),col,tint(col,'#184679',.25)),tint(col,'#ffffff',.51),4)
 noShade()
 save();c.clip(p)
 // A moving paper texture is clipped to the same cut edge as the stitched seam.
 at(540+sin(l.phase)*39,l.y)
 sprite('paperSea'+s.w,[-s.w/2-85,-330,s.w+170,900],()=>grain([-s.w/2-85,-330,s.w+170,900],1.58,31),.65)
 end();end()
 c.setLineDash([9*k,10*k]);c.translate(0,19*k)
 line(seam,'#1f4d7259',5*k);c.translate(-1,-2)
 line(seam,'#fffdf2e8',3.4*k);end()
}
function foldBoat(s){
 const q=s.boat,k=q.k,t=s.clock,game=s.game
 const aura=game&&game.pull>0
 save()
 dot(q.x,q.level+8,113*k,'#13467748',13*k)
 for(let i=0;i<2;i++){
  const a=(t*1.28+i*.5)%1
  save();alpha(1-a)
  c.beginPath();c.ellipse(q.x,q.level+7,(96+88*a)*k,(14+19*a)*k,0,0,TAU)
  c.strokeStyle='#fffde1';c.lineWidth=5*k;c.stroke();end()
 }
 end()
 if(aura){
  for(let j=0;j<4;j++){
   const a=t*3+j*PI/2
   cross(q.x+cos(a)*k*145,q.y+k*(sin(a)*90-79),19*k,a,j%2?'#fff7b0':'#ffbbbd')
  }
 }
 at(q.x,q.y,q.a,k)
 const sail=colors.sail||'#ffcc39'
 sprite('sail'+sail,[-146,-200,295,265],()=>{
  shadow(11,4,9,'#26355755')
  line('M-9 -22 L-11 -155','#875134',6)
  let p=path('M-18 -147 L-27 -51 L-101 -55 Q-64 -88 -18 -147','#fff9dc','#fffdf6',4)
  noShade();path('M-18 -147 L-27 -51 L-54 -52Z','#f5d7a4')
  deckle(p,[-108,-150,95,104],1.5)
  p=path('M-3 -147 Q59 -110 82 -53 L0 -48Z',sail,'#fff7cc',5)
  path('M-3 -147 L33 -51 L0 -48Z','#95450923')
  deckle(p,[-6,-156,94,118],1.68)
  at(28,-85,.12);path(starShape(19),'#fffce6','#fff',2);end()
  shadow(12,0,10,'#24416255')
  let hull=path('M-116 -68 L-9 -30 L116 -70 L74 -2 L-67 2Z','#ff524e','#fff9d8',5)
  noShade()
  path('M-116 -68 L-9 -30 L74 -2 L-67 2Z','#ca3946')
  path('M-116 -68 L-9 -30 L-67 2Z','#ff8470')
  line('M-108 -62 L64 -5','#ffcc9b',4);deckle(hull,[-120,-77,248,85],2.6)
  for(let i=0;i<3;i++)dot(21+21*i,-25-i*7,5.4,'#fff9da')
 },res)
 at(-12,-163,.12*sin(t*7)-q.vx*.00008)
 path('M0 0 L-54 -8 L-40 8 L-57 27 L0 23Z',s.flag?'#ffce35':'#fa6258','#fff8df',4)
 end()
 if(game&&game.streak>0){
  at(-8,-43,-q.a);starArt(32);end()
 }
 end()
}
function whale(s){
 const age=s.whale
 if(age<0||age>3.7&&!(s.game&&s.game.done))return
 const u=clamp(age/2.36),bob=sin(age*3)
 const jump=age<2.36?sin(PI*u):0
 const k=s.scale*(s.game?1.3:s.portrait?.86:1)
 const parked=s.game&&s.game.done
 const x=parked?540+170*(1-u)*cos(age*2):s.portrait?784:282+u*520
 const y=s.portrait?s.line-128:s.line+k*((parked?-95:76)-jump*(parked?205:260)+bob*16+(parked?0:202*smooth(age,2,3)))
 s.whaleSpot={x,y}
 at(x,y,(parked?.05:-.17)*cos(u*PI)-.05*bob,k)
 around(-148,0,.32*sin(age*6))
 path('M-126 25 Q-195 -2 -186 -84 Q-225 -139 -288 -94 Q-256 -53 -220 -57 Q-260 -35 -267 15 Q-218 35 -186 -18 L-155 61Z','#537cdd','#c1f7fe',6)
 end()
 sprite('skywhale',[-224,-172,473,318],()=>{
  shadow(13,3,8)
  const p=path('M-202 -18 C-120 37 -132 -89 -19 -125 C91 -158 204 -100 202 -2 C214 99 99 130 -34 101 Q-172 90 -202 -18Z',grad(0,-132,0,96,'#7accea','#599be6','#525cbd'),'#e0fffc',5)
  noShade()
  save();c.clip(p)
  path('M-190 0 Q-116 100 44 51 Q154 20 226 11 L212 132 L-139 144Z','#fffae5')
  for(let n=0;n<11;n++)line('M'+(-116+n*29)+' 46 q-14 41 15 85','#569bd529',4)
  end();deckle(p,[-210,-158,440,295],1.64)
  dot(150,2,26,'#fa9e99',14)
  line('M107 -22 q12 -25 29 -4','#222e54',8)
  line('M166 17 q12 12 33 -4','#222e54',6)
  let nodes=[[-126,24],[-73,-19],[-30,-9],[2,-68],[44,-42],[84,-82]]
  line('M-126 24 L-73 -19 L-30 -9 L2 -68 L44 -42 L84 -82','#fff5ac',3)
  for(let [x,y] of nodes){at(x,y);path(starShape(14),'#ffda43','#fff9bd',3);end()}
 },res)
 around(30,26,-.4+.58*sin(age*5))
 path('M32 28 Q-21 19 -52 84 Q15 108 53 37','#387dd0','#ade9ff',4)
 end()
 for(let i=0;i<7;i++){
  const v=(age*.9+i*.23)%1
  at(67+v*(i%2?-1:1)*(i*17+31),-119-156*easeArc(v),v*5)
  alpha(sin(v*PI));if(i%2)starArt(23);else dot(0,0,10,'#a7faff',18)
  end()
 }
 end()
}
function banks(s,front){
 if(!front){layer(s,0);return}
 const k=s.scale
 whale(s)
 for(const fish of s.fish){
  let v=fish.age/1.22
  at(fish.x+v*fish.dir*320*k,fish.y+k*(123-319*easeArc(v)),(v-.5)*2*fish.dir,k*fish.dir,k)
  path('M-44 0 L-96 -38 L-89 33Z','#ffcd36','#fff9c6',4)
  path('M-55 0 L-12 -48 Q61 -45 72 0 Q44 45 -13 39Z','#ff7559','#fff6c3',5)
  path('M-55 0 L-12 -48 L12 11Z','#ffab40')
  dot(39,-9,7,ink);end()
 }
 layer(s,1)
 for(const trail of s.trails){
  const a=trail.age/.56
  save();alpha(1-a)
  dot(trail.x,trail.y-a*28,24*k,'#fffbd6',6*k)
  if(s.game&&s.game.pull>0)cross(trail.x,trail.y-46*a,17*k,a,'#fff38e')
  end()
 }
 foldBoat(s)
 layer(s,2);layer(s,3)
 for(const d of s.drops){
  at(d.x,d.y,(d.vx>0?1:-1)*(.38+d.age*3),d.size/18)
  alpha(1-smooth(d.age/d.life,.44,1))
  if(d.kind==='star'){
   if(d.i%3===1)starArt(31);else path('M-7 -18 L8 -18 L7 18 L-6 18Z',['#ff6a71','#78e5cb','#fff9b9'][d.i%3])
  }else if(d.i%3===1)cross(0,0,18,.23,'#fff694')
  else path('M0 -20 Q22 13 0 17 Q-20 14 0 -20Z',d.i%3?'#acffec':'#fffeec','#fff',2.5)
  end()
 }
}
function flyingStar(s,a){
 const k=s.scale*(a.wing?1.11:1.04),t=s.clock
 if(a.trail)for(let i=0;i<a.trail.length;i++){
  const pt=a.trail[i]
  save();alpha(i*.08)
  if(i%3===1)cross(pt.x,pt.y,15*k,t,'#ffeb93')
  else dot(pt.x,pt.y,k*(i+2),'#fff5a5')
  end()
 }
 at(a.x,a.y,.2*sin(t*5),k)
 if(a.wing){
  for(let i of [-1,1]){
   at(i*39,1,i*(.58*sin(14*t)-.28),i,1)
   path('M0 -13 Q36 -51 71 -40 Q71 -19 44 -10 L60 -12 Q53 24 5 26Z','#fff8fe','#9f86d6',5)
   line('M11 10 Q36 0 43 -10','#e5b9e1',5);end()
  }
 }
 shadow(10,0,5,'#4a35489c')
 path(starShape(65),'#ff9d20','#fff9cf',10)
 noShade();starArt(62,true);end()
}
function beachCrab(q,t,k){
 at(q.x,q.y-42*k+sin(t*12)*6,q.dir*sin(t*9)*.12,k)
 if(q.hit)alpha(.53)
 for(let side of [-1,1]){
  at(0,0,0,side,1)
  for(let i=0;i<3;i++){
   around(40,6+i*9,.39*sin(t*22+i*2))
   line('M39 '+(i*8)+' q30 -4 39 19','#ab3547',12);end()
  }
  at(51,-18,.34*sin(13*t+side))
  path('M-11 12 Q-8 -10 10 -19 Q-1 -42 18 -58 L33 -35 L45 -57 Q63 -18 19 -9 L7 14Z','#ff6654','#ffe7bd',4)
  end();end()
 }
 dot(0,4,60,'#f45944',40)
 dot(-3,-7,53,'#ff8755',28)
 for(let side of [-1,1]){
  dot(side*22,-23,19,'#fff4cc')
  dot(side*22-4*q.dir,-22,8,ink)
 }
 line('M-13 11 Q0 27 14 10','#803532',6)
 end()
}
function foreground(s){
 const g=s.game
 if(s.loose)flyingStar(s,s.loose)
 if(!g)return
 if(g.crab)beachCrab(g.crab,s.clock,s.scale)
 for(const a of g.balls)flyingStar(s,a)
 for(const f of s.fireworks){
  at(f.x,f.y-97-f.age*149,0,s.scale)
  alpha(1-smooth(f.age,.45,.9));c.textAlign='center';c.font='900 66px sans-serif'
  c.strokeStyle='#16426c';c.lineWidth=14;c.lineJoin='round'
  c.strokeText('+'+f.points,0,0);c.fillStyle='#fff6a7';c.fillText('+'+f.points,0,0);end()
 }
}
function background(t,w,h,day){
 let L=540-w*.5,R=L+w,top=720-h*.5,bottom=top+h
 const region=[L-2,top-2,w+4,h+4]
 for(let j=day>=1?1:0;j<=(day>0?1:0);j++){
  save();if(j)alpha(day)
  sprite('sky'+j+w+'-'+h,region,()=>{
   c.fillStyle=j?grad(0,top,0,bottom,'#3aaece','#74d6e2','#b4ece6','#ffedbf'):grad(0,top,0,bottom,'#122449','#204b71','#286b89','#63a7ba')
   c.fillRect(...region)
   let g=c.createRadialGradient(413,410,34,488,713,1020)
   g.addColorStop(0,j?'#fff8be36':'#5cced422');g.addColorStop(1,j?'#536cae28':'#040d2931');c.fillStyle=g;c.fillRect(...region)
   grain(region,1.22)
  },min(res,1.18));end()
 }
 if(pose.sea.game&&pose.sea.game.round===1){
  save();alpha(.58)
  c.fillStyle=grad(0,top,0,bottom,'#7665c3','#ff97a0','#ffe495');c.fillRect(...region)
  end()
 }
 if(day>.005){
  save();alpha(day)
  at(540,944-209*day)
  sprite('bow',[-776,-755,1552,1580],()=>{
   ;['#f77472','#ffa054','#ffe26b','#a4d879','#64cfc5','#92a8e5'].forEach((col,i)=>{
    let curve=new Path();curve.moveTo(-678+45*i,724);curve.arc(0,0,678-45*i,PI,TAU);curve.lineTo(678-45*i,724)
    if(!i)shadow(8,0,8,'#52435155')
    line(curve,col,48);noShade();let d=new Path();d.moveTo(-700+45*i,724);d.arc(0,0,700-45*i,PI,TAU);d.lineTo(700-45*i,724);line(d,'#fffada5e',3)
   })
   let p=new Path();p.moveTo(-702,725);p.arc(0,0,702,PI,TAU);p.lineTo(702,725);p.lineTo(429,725);p.arc(0,0,429,TAU,PI,true);p.lineTo(-429,725);p.closePath();deckle(p,[-706,-704,1412,1430],1.26)
  },res*.95);end();end()
 }
 let rng=random(1929)
 for(let i=0;i<250;i++){
  let x=-1200+3480*rng(),y=-650+2600*rng(),f=rng(),u=sin(t*2.6+f*35)
  if(x<L||x>R||y<top||y>bottom)continue
  save();alpha(.55+u*.28)
  if(f>.65) cross(x,y,1+f*6+2*u,.13*cos(t+i))
  else dot(x,y,1+3*f,'#fffce8')
  end()
 }
 if(day<1&&(!pose.sea.game||day<.1)){
  at(min(955,R-139),max(top+186,148+top*.39)-380*day,-.25+.05*sin(t*.91))
  sprite('moon',[-136,-133,284,295],()=>{
   let d='M-14 -94 C99 -91 129 52 26 88 Q-46 113 -90 51 C11 95 80 -40 -14 -94Z'
   shadow(25,0,0,'#ffdc8655');path(d,'#ffe997');shadow(12,8,14)
   let p=path(d,grad(0,-95,0,86,'#fffce7','#ffe394'),'#fff5c6',3);noShade();deckle(p,[-94,-94,203,204],2)
  });end()
 }
 // Suspended paper stars hang from the top of the theatre.
 let garland=[[139,181,42],[290,95,26],[633,113,30],[1041,517,24],[44,464,23],[-182,325,53],[1257,287,48],[-391,481,38],[1498,515,37],[-614,220,60],[1716,191,65]]
 garland.forEach(([x,y,r],i)=>{
  let yy=y+top*.64+3*sin(i+t*.7),xx=x+10*sin(.91*t+i)
  line('M'+x+' '+(top-4)+' L'+xx+' '+yy,'#fff2c399',1.6)
  at(xx,yy,sin(t*.91+i)*.18);starArt(r,false,i%4===1);end()
 })
 for(let i of [-1,1]){
  let x=540-i*w/2
  at(x,top,0,1,-1)
  cloud(1,-179*i,-146,.87,'#8490be',i,.04*i)
  cloud(1,-208*i,-110,.72,'#a6d6e5',i,.005*i)
  end()
 }
 banks(pose.sea,false)
}
function starPos(t,p){
 const r=palm(p,true),l=palm(p,false),toe=turn(turn({x:1745,y:2077},1413,2337,p.leg),1234,2262,p.tilt)
 function arc(a,b,u,h,ext=0){return {x:mix(a.x,b.x,u)+ext*easeArc(u),y:mix(a.y,b.y,u)-easeArc(u)*h}}
 let v,spin=0,sz=137
 if(p.live){
  const center=turn(turn({x:1244,y:1585},1192,1872,p.ha),1234,2262,p.tilt)
  const y=r.y-120-87*sin(t*2)
  // Above the waving hand the star describes the outside of the face.
  const clearance=432-124*smooth(abs(y-center.y),110,430)
  v={x:max(center.x+clearance,r.x+36*sin(t*1.72)),y}
  spin=.19*sin(t*2)
 }
 else if(t<4){
  let u=smooth(t,.6,4);v={x:1890+264*sin(u*PI*1.26)+92*sin(u*TAU),y:635+u*(r.y-635)+21*sin(5*t)}
  v.x=mix(v.x,r.x,smooth(t,2.75,4));spin=-.34*sin(TAU*u)
 }else if(t<6){
  let u=ramp(t,4.25,5.99);v=arc(r,l,u,990);spin=TAU*-u
 }else if(t<8){
  let u=ramp(t,6.32,7.99);v=arc(l,toe,u,76);v.y+=238*easeArc(u);spin=u*TAU
 }else if(t<10){
  let u=ramp(t,8.21,9.99);v=arc(toe,r,u,360,334);spin=-u*TAU
 }else if(t<18){
  let u=ramp(t,10.26,12.5),q=clamp((t-12.5)/3)
  if(t<12.5){v=arc(r,{x:2115,y:820},u,430,351);spin=u*TAU}
  else if(t<15.5){v=arc({x:2115,y:820},{x:311,y:945},q,505);spin=-q*TAU}
  else {u=ramp(t,15.5,17.96);v=arc({x:311,y:945},r,u,276,-134);spin=u*TAU}
 }else {v={x:r.x-24*sin((t-18)*3),y:r.y-abs(sin((t-18)*3.14))*max(0,135-(t-18)*84)-60*smooth(t,19,20)}}
 return {...v,spin:spin+sin(t*4)*.11,size:sz}
}
function pop(x,y,t,seed,count=16,big=1){
 if(t<0||t>1.4)return
 let rnd=random(seed)
 for(let i=0;i<count;i++){
  let u=t/(.77+.62*rnd()),a=TAU*(i+rnd())/count,b=(145+238*rnd())*big,col=['#ff626a','#ffbb23','#45cabd','#779fe6','#fff7c3'][i%5]
  if(u>=1)continue
  let k=(1-(1-u)**2)*b
  at(x+cos(a)*k,y+sin(a)*k+137*big*u*u-94*u,a+u*PI*2.5);alpha(1-smooth(u,.54,1))
  if(i%4===0)cross(0,0,27,0,col)
  else if(i%5===0)starArt(26,false,true)
  else{c.fillStyle=col;c.fillRect(-7,-15,16,32)}
  end()
 }
}
function friend(t,p,s){
 let squish=0
 if(!p.live){
  for(let [n,pt] of [[4,palm(p,true)],[6,palm(p,false)],[8,turn({x:1747,y:2070},1413,2337,p.leg)],[10,palm(p,true)],[18,palm(p,true)]]){
   pop(pt.x,pt.y,t-n,n+9,20);squish+=.26*pulse(t,n-.06,.31)
  }
  if(t>.8&&t<18)for(let n=15;n>0;n--){
   let z=starPos(max(0,t-n*.034),p)
   let dx=z.x-s.x,dy=z.y-s.y
   if(dx*dx+dy*dy<12000)continue
   save();alpha(.85-n*.045)
   if(n%4===0)cross(z.x,z.y,18,PI*n/6,'#ffcb31')
   else dot(z.x,z.y,(16-n)*.82,'#ffb42f');end()
  }
 }
 at(s.x,s.y,s.spin,1+squish,1-squish)
 let g=c.createRadialGradient(0,0,52,0,0,207);g.addColorStop(0,'#ffec78aa');g.addColorStop(1,'#ffd03600');dot(0,0,210,g)
 starArt(s.size,true,false,t%4>3.55&&t%4<3.72);end()
 if(!p.live){
  for(let i=0;i<7;i++){
   let u=ramp(t,18.75+i*.29,20.7+i*.29)
   if(u>0&&u<1){
    at(s.x+sin(i*1.62+u*2)*u*360+u*229,s.y-u*1190,.21*sin(i+6*u))
    alpha(min(1,u*6,(1-u)*5));starArt(75+i%3*27,false,true);end()
   }
  }
 }
}
function hit(x,y){
 const q=inPicture(pose,x,y)
 let sea=pose.sea,boat=sea.boat
 if(Math.abs(x-boat.x)<138*boat.k&&y>boat.y-197*boat.k&&y<boat.y+48*boat.k)return {...q,id:'boat',sx:boat.x}
 if(sea.paint){
  for(let i=3;i>=1;i--)if(y>=surface(sea,x,i))return {...q,id:'sea',sheet:i,sx:x}
 }
 if(sea.whaleSpot&&Math.hypot(x-sea.whaleSpot.x,y-sea.whaleSpot.y)<174*sea.scale)return {...q,id:'whale'}
 if(sea.loose&&Math.hypot(x-sea.loose.x,y-sea.loose.y)<87)return {...q,id:'star'}
 if(!sea.loose&&Math.hypot(q.x-pose.star.x,q.y-pose.star.y)<155)return {...q,id:'star'}
 for(const name of ['left','right','shoe']){
  const pt=contact(pose.p,name)
  if(Math.hypot(q.x-pt.x,q.y-pt.y)<(name==='left'?124:134))return {...q,id:name==='shoe'?'tip':name}
 }
 const torso=turn(q,1234,2262,-pose.p.tilt)
 const heel=turn(turn(torso,1225,2339,-pose.p.stride),1216,2497,-pose.p.heel)
 if(Math.hypot(heel.x-1175,heel.y-2552)<134)return {...q,id:'boot'}
 for(let i=rays.length-1;i>=0;i--){
  let [x,y,d]=rays[i]
  if(c.isPointInPath(new Path(d),q.x,q.y))return {...q,id:'ray'+i,note:notes[i%notes.length]}
 }
 if(Math.hypot(q.x-1140,q.y-1900)>930){
  for(let i=3;i>=0;i--){
   if(y>=surface(sea,x,i)-(i?0:8))return {...q,id:'sea',sheet:i,sx:x}
  }
 }
 let f=torso,h=turn(f,1192,1872,-pose.p.ha),leg=turn(f,1413,2337,-pose.p.leg)
 let id=h.y<1876&&Math.hypot(h.x-1245,h.y-1590)<357?'face':leg.x>1370&&leg.y>2180?(leg.x<1667?'boot':'tip'):f.x<1030?'left':f.x>1490?'right':'body'
 return {...q,id:Math.hypot(q.x-1140,q.y-1900)<930?id:'sky'}
}
function draw(ctx,time,opt={}){
 c=ctx
 let t=time,live=!!opt.live,w=opt.w||1080,h=opt.h||1440,zoom=opt.zoom||1
 let top=720-h/2,bot=720+h/2,day=live?(opt.day??1):smooth(t,9.88,12.11),p=solve(t,live,opt)
 if(opt.exporting){p.shut=0;p.wink=0}
 let s=starPos(t,p),scale=zoom*(live?.371:.381+.017*sin(TAU*t/12)+.009*p.bob)
 let game=live?opt.game:null

 let x=467+22*sin(t*1.23)+p.swing*225-78*(opt.swing||0),y=409+sin(t*1.7)*9+p.bob*21-24*p.joy+(opt.y||0)+(1-zoom)*270
 const sea=live&&!opt.exporting?opt.sea:PaperSea.still(w,h,t,opt.exporting?opt.sea:null,!live)
 if(game&&!opt.exporting){
  const half=(sea.line-sea.high)*.29
  scale=.371*clamp(half*2/1065,.38,.7)
  x=540-(1170-1023)*scale+sin(t*1.57)*23
  y=sea.high+half+54*sea.scale-702*scale+p.bob*9
 }
 const current={x,y,s:scale,a:p.swing,p,star:s,sea}
 current.hands={left:project(current,palm(p,false)),right:project(current,palm(p,true)),shoe:project(current,contact(p,'shoe'))}
 if(!opt.exporting&&(game&&!game.done||sea.loose)){
  const target=sea.loose||game.balls[0]||sea.boat
  s={...s,...inPicture(current,target.x,target.y)}
  current.star=s
 }
 const previous=pose
 pose=current
 save();base=ctx.canvas.width/w
 c.setTransform(base,0,0,base,(w/2-540)*base,(h/2-720)*base)
 background(t,w,h,day)
 at(x,y,p.swing,scale);c.translate(-1023,-1173)
 disk()
 body(t,p,s)
 for(let i=0;i<rays.length;i++){
  let z=(opt.clock??t)-(impact['ray'+i]??-3),k=z>0&&z<1.2?Math.exp(-5*z)*sin(z*19)*1.9:0
  ray(i,(.033+p.go*.041)*sin(t*3.1+i*.78)+p.bob*.017,k)
 }
 dot(1023,1173,60,'#00042220');dot(1023,1177,49,'#594d45')
 end()
 around(x,y,0,1,max(1,(y-top+52)/680));cord(x,y-9,-p.swing*.52);end()
 at(x,y,p.swing,scale);c.translate(-1023,-1173)
 if(opt.exporting||!game&&!sea.loose||game&&game.done)friend(t,p,s)
 if(live&&opt.finale>0){
  for(let i=0;i<10;i++){
   let u=(opt.finale-.126*i)/1.62
   if(u<=0||u>=1)continue
   at((i%2?444:1918)+124*sin(i+u*5),2320-u*1540,.26*sin(i+u*7))
   alpha(min(1,u*6,(1-u)*5));starArt(77+i%3*21,false,i%3!==1);end()
  }
 }
 if(!opt.exporting)for(let j=effects.length-1;j>=0;j--){
  let ev=effects[j],u=(opt.clock??t)-ev.t
  if(u>1.6){effects.splice(j,1);continue}
  pop(ev.x,ev.y,u,j+6,17)
  if(ev.heart){at(ev.x+48*sin(4*u),ev.y-u*612,-.23*cos(4*u))
   alpha(1-smooth(u,.66,1.4));starArt(106,false,true);end()}
 }
 end()
 if(!live){
  for(let j=0;j<10;j++){
   let u=(t-11.5-j*.38)/4.75
   if(u>0&&u<1){
    let x=(j%2?84:932)+sin(u*7+j)*113,y=top+(bot-top+240)*u-150
    at(x,y,u*8+j);starArt(23+j%3*12,false,j%2===1);end()
   }
  }
 }
 banks(sea,true);if(!opt.exporting)foreground(sea);end()
 if(opt.exporting)pose=previous
 return current
}
function change(id,col){
 if(col){colors[id]=col;clear(id==='sail'?'sail':id.startsWith('ray')?id+'-':'fill-'+id)}
 else {for(let k of Object.keys(colors))delete colors[k];clear('fill-');clear('ray');clear('sail')}
}
function tap(q,t,heart=true){impact[q.id]=t;if(effects.length>14)effects.shift();effects.push({...q,t,heart})}
return {draw,hit,tap,change,colors,clear,pose:()=>pose}
}
root.makeTheatre=makeTheatre
})(window)
