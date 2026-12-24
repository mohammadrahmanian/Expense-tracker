/**
 * @schema 2.28
 * @input ink: color = #A78236
 * @input count: number = 18
 */
const w=pencil.width,h=pencil.height,paths=[];
for(let j=0;j<pencil.input.count;j++){
 let d="";
 const p=2*Math.PI*j/pencil.input.count;
 for(let i=0;i<=540;i++){
 const a=i/540*Math.PI*2;
 const r=.31+.076*Math.cos(12*a+p)+.074*Math.cos(p)+.019*Math.cos(24*a+2*p);
 d+=(i?"L":"M")+(w*(.5+r*Math.cos(a))).toFixed(2)+" "+(h*(.5+r*Math.sin(a))).toFixed(2);
 }
 paths.push({type:"path",name:"Engraving "+(j+1),width:w,height:h,viewBox:[0,0,w,h],geometry:d+"Z",stroke:pencil.input.ink,strokeWidth:.57});
}
return paths;