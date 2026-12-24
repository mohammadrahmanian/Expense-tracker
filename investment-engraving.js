/**
 * @schema 2.28
 * @input share: number = 48
 * @input color: color = #FFFFFF
 * @input petals: number = 13
 */
const {width:w,height:h,input:a}=pencil;
const out=[];
for(let i=0;i<a.share;i++){
 let d="";
 for(let j=0;j<=480;j++){
  const t=2*Math.PI*j/480, k=i/a.share;
  const r=w*(.26+.14*k+.073*Math.cos(t*a.petals+4*k)+.027*Math.sin(t*5-3*k));
  d+=(j?"L":"M")+(w/2+r*Math.cos(t)).toFixed(2)+" "+(h/2+r*Math.sin(t)).toFixed(2);
 }
 out.push({type:"path",name:"One percent "+(i+1),x:0,y:0,width:w,height:h,viewBox:[0,0,w,h],geometry:d+"Z",stroke:a.color,strokeWidth:.9})
}
return out