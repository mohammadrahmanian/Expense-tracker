/**
 * @schema 2.28
 * @input start: number = 96
 * @input end: number = 40
 * @input amount: number = 2400
 */
const {width:w,height:h,input:a}=pencil;
let d="";
for(let j=1;j<a.amount/50;j++){
 const x=a.start+j*3, to=a.end+j*3
 d+="M"+x+" 0 C"+x+" "+h*.55+" "+to+" "+h*.45+" "+to+" "+h
}
return [{type:"path",name:"€50 intervals",width:w,height:h,x:0,y:0,viewBox:[0,0,w,h],geometry:d,stroke:"#133A3475",strokeWidth:.75}]