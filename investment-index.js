/**
 * @schema 2.28
 * @input shares: string = "48,22,8,16,6"
 * @input colors: string = "#186357,#CE8A14,#B56853,#537AAB,#82914B"
 */
const shares=pencil.input.shares.split(",").map(Number),colors=pencil.input.colors.split(","),w=pencil.width/100,h=pencil.height;
let x=0,out=[];
shares.forEach((v,j)=>{
for(let i=0;i<v;i++){
let gap=i===0&&j?4:1;
out.push({type:"rectangle",name:"One percent of market value",x:x*w+gap/2,y:0,width:w-gap,height:h,cornerRadius:1.5,fill:colors[j]})
x++
}
})
return out;