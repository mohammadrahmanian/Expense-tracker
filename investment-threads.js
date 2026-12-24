/**
 * @schema 2.28
 * @input from: number = 120
 * @input to: number = 200
 * @input fromHeight: number = 30
 * @input toHeight: number = 45
 * @input count: number = 8
 */
const {width:w,height:h,input:a}=pencil;
let d="";
for(let i=1;i<a.count;i++){
const f=i/a.count;
const l=a.from+f*a.fromHeight,r=a.to+f*a.toHeight;
d+="M0 "+l+" C"+w*.44+" "+l+" "+w*.56+" "+r+" "+w+" "+r
}
return [{type:"path",name:"Portfolio percentage divisions",width:w,height:h,x:0,y:0,geometry:d,viewBox:[0,0,w,h],stroke:"#FFFFFF65",strokeWidth:.9}];