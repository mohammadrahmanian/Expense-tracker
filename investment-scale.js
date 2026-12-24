/**
 * @schema 2.28
 * @input divisions: number = 100
 * @input color: color = #474238
 * @input start: number = -39.6
 */
const n=pencil.input.divisions,w=pencil.width,h=pencil.height;
const lines=[0,1].map(major=>{
 let d="";
 for(let i=0;i<n;i++){
 if(Number(i%5===0)!==major)continue;
 let t=(pencil.input.start+360*i/n)*Math.PI/180;
 const pt=r=>[w/2+r*Math.cos(t),h/2+r*Math.sin(t)].map(a=>a.toFixed(2)).join(" ");
 d+="M"+pt(w/2-2)+" L"+pt(w/2-(major?15:8));
 }
 return {type:"path",name:major?"Five percent marks":"Single percent marks",x:0,y:0,width:w,height:h,viewBox:[0,0,w,h],geometry:d,stroke:pencil.input.color,strokeWidth:major?1.8:1,opacity:major?1:.64}
});
return lines;