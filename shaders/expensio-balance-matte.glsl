precision highp float;
/** @resolution */
uniform vec2 size;
/** @content */
uniform sampler2D art;
void main(){
 vec2 uv=gl_FragCoord.xy/size;
 vec4 rgba=texture2D(art,uv);
 vec3 c=rgba.rgb;
 float tone=dot(c,vec3(.299,.587,.114));
 float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
 float edge=max(smoothstep(.027,.106,sat),1.-smoothstep(.415,.635,tone));
 vec2 q=vec2(uv.x,1.-uv.y)*vec2(792.,472.);
 if(q.y>314.)edge=1.-smoothstep(68.,69.5,distance(q,vec2(395.3,334.5)));
 float shadow=(1.-smoothstep(.0,.24,distance((uv-vec2(.53,.139))*vec2(.94,4.4),vec2(0.))))*.24;
 edge*=smoothstep(.0,.015,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
 gl_FragColor=vec4(c*edge,edge+(1.-edge)*shadow)*rgba.a;
}