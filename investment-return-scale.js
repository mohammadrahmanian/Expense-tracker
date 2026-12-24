/**
 * @schema 2.28
 * @input baseline: number = 356
 * @input unit: number = 10
 */
const {width:w,height:h,input:a}=pencil;
let marks="",d="";
for(let i=-13;i<=33;i++){
let y=a.baseline-i*a.unit;
marks+="M72 "+y+" h"+(i%5===0?13:5);
if(i%10===0&&i!==0)d+="M85 "+y+" H"+(w-20);
}
return [{type:"path",name:"One point intervals",width:w,height:h,viewBox:[0,0,w,h],geometry:marks,stroke:"#9CB4CC",strokeWidth:1},{type:"path",name:"Ten point guides",width:w,height:h,viewBox:[0,0,w,h],geometry:d,stroke:"#95B3D14A",strokeWidth:1,strokeDash:[3,5]}]