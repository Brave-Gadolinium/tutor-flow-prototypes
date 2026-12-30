const points=[[62,191],[158,108],[253,182],[346,107],[433,194],[533,129]]
function landscape(canvas,region,progress){
 const c=canvas.getContext('2d')
 let seed=381+region
 const rnd=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function blob(x,y,w,h,col){
 for(let j=-h;j<=h;j++){let a=Math.round(w*Math.sqrt(1-j*j/h/h));rect(x-a,y+j,2*a+1,1,col)}
 }
 const dark='#342440',cream='#fff0bb',wood='#994f35',white='#fffee2'
 const [grass,light,shade]=[['#9bde56','#cdf465','#56b450'],['#edb445','#ffdf69','#db8241'],['#c2faff','#fffefa','#72bed6']][region]
 const islands=[[59,179,73,71],[144,105,73,72],[252,179,69,69],[340,94,67,61],[436,181,70,69],[533,101,75,67],[37,32,28,21],[340,270,39,23],[581,236,34,29],[198,285,32,24]]
 const coast=new Int16Array(600*300)
 const sea=['#27b7d9','#43d4e4','#67e8e1','#91f4de','#fffdd6','#ffce7e','#ffe693','#fff4ad','#65ae49',grass]
 for(let y=0;y<300;y++)for(let x=0;x<600;x++){
 let d=-100
 for(const [a,b,w,h] of islands){
 if(Math.abs(x-a)>w+26||Math.abs(y-b)>h+26)continue
 d=Math.max(d,(1-Math.sqrt(((x-a)/w)**2+((y-b)/h)**2))*h)
 }
 d+=3*Math.sin(x*.12+y*.05)+2*Math.cos(y*.23+x*.08)+1.2*Math.cos(x*.38+y*.31)
 coast[y*600+x]=d
 let k=d<-18?0:d<-10?1:d<-6?2:d<-2?3:d<0?4:d<3?5:d<6?6:d<8?7:d<10?8:9
 if(d>0&&coast[(y-7)*600+x]>10&&d<10)rect(x,y,1,1,d<3?'#a95d39':x%9<3?'#cf7740':'#e89550')
 else rect(x,y,1,1,sea[k])
 }
 for(let i=0;i<4200;i++){
 const x=rnd(600),y=rnd(300),d=coast[y*600+x]
 if(d<-3)rect(x,y,rnd(8)+1,1,i%4?'#ffffff49':'#107fbc5a')
 if(d>13){
 rect(x,y,rnd(4)+1,1,i%2?light:shade)
 if(i%7===0){rect(x,y-2,1,3,'#488452');rect(x-1,y-3,3,2,i%3?white:'#fa5873')}
 }
 }
 function tree(x,y,pink){
 const a=pink?['#843563','#cb4977','#ff85a1','#ffc2c4']:region===1?['#933f40','#cb512d','#ff8a28','#ffd342']:['#165164','#157964','#39ac55',region===2?white:'#91db4e']
 blob(x,y,12,4,'#23635755')
 rect(x-3,y-14,6,15,dark);rect(x-2,y-14,3,14,wood)
 for(const [dx,dy,w] of [[0,14,11],[-6,17,7],[6,17,7],[0,24,9]]){
 blob(x+dx,y-dy,w,w-1,a[0]);blob(x+dx,y-dy-2,w-1,w-2,a[1]);blob(x+dx-1,y-dy-4,w-2,w-4,a[2])
 rect(x+dx-4,y-dy-w+1,5,2,a[3]);rect(x+dx-5,y-dy-w+3,2,2,a[3])
 }
 }
 function peak(x,y,h){
 for(let j=0;j<h;j++){
 let a=Math.floor(j*.65)+rnd(2)
 rect(x-a,y-h+j,a+1,1,j<h*.32?white:'#927997')
 rect(x,y-h+j,a,1,j<h*.38?'#bbdcf6':'#65557d')
 if(j>h*.25)rect(x-a+2,y-h+j,3,1,'#b398a5')
 }}
 for(const [x,y,h] of [[304,74,45],[333,70,61],[356,71,41],[483,90,54],[567,84,66],[591,94,52],[411,141,33]])peak(x,y,h)
 for(let j=0;j<5;j++){
 const [x,y]=points[j],[u,v]=points[j+1]
 for(let X=x;X<u;X++){
 const Y=Math.round(y+(v-y)*(.5-.5*Math.cos(Math.PI*(X-x)/(u-x))))
 const bridge=coast[Y*600+X]<13
 rect(X,Y-5,1,14,bridge?'#693241':'#d18b41')
 rect(X,Y-6,1,12,bridge?X%5?'#e98b46':'#743b32':'#ffdf89')
 if(bridge){
 if(X%5)rect(X,Y-5,1,2,'#ffb859')
 if(X%10===0)for(let k of [-7,6]){rect(X,Y+k-5,3,10,dark);rect(X,Y+k-6,3,2,cream)}
 }else rect(X,Y+rnd(9)-4,1,1,'#efb55e')
 if(X%12<4)rect(X,Y,1,2,j<progress?'#fffef1':'#ad6437')
 }}
 for(const [x,y] of [[37,36],[16,162],[37,140],[51,147],[98,105],[109,87],[134,69],[180,70],[201,99],[130,145],[187,131],[218,183],[234,146],[282,153],[290,201],[312,97],[369,89],[389,85],[378,124],[398,184],[423,153],[456,148],[482,184],[483,111],[566,114],[586,132],[17,218],[86,224],[102,216],[233,226],[266,223],[335,276],[356,270],[407,221],[467,217],[580,244]])tree(x,y,rnd(4)===1)

 function building(x,y,w,h,color,lit){
 blob(x,y,w+4,4,'#34244055')
 rect(x-w,y-h,w*2, h,dark);rect(x-w+2,y-h,w*2-4,h-2,cream)
 rect(x+w-7,y-h,5,h-2,'#d58c64')
 rect(x-4,y-11,8,11,dark);rect(x-2,y-9,4,8,wood)
 for(let dx of [-w+4,w-9]){
 rect(x+dx,y-h+5,5,7,dark);rect(x+dx+1,y-h+6,3,5,lit?'#ffbf24':'#6da5cf')
 }
 for(let j=0;j<w+6;j++){
 const a=Math.round(j*(w+3)/(w+5))
 rect(x-a-1,y-h-w-5+j,2*a+3,1,dark)
 rect(x-a,y-h-w-5+j,a,1,color)
 rect(x,y-h-w-5+j,a,1,'#853259')
 if(j%4===0)rect(x-a+2,y-h-w-5+j,Math.max(1,a-2),1,'#ffffff55')
 }
 rect(x-w-3,y-h+1,w*2+7,2,dark)
 }
 building(38,177,13,16,'#fb5140',true)
 building(72,167,16,19,'#ff6941',true)
 building(155,88,14,30,'#f15647',progress>=2)
 building(346,86,13,32,'#4279dc',progress>=4)
 building(533,116,17,52,'#9651fb',progress>=6)
 for(let x of [505,561])building(x,118,12,32,'#9355fa',progress>=6)
 rect(519,93,29,25,dark);rect(521,95,25,21,'#c7afc9')
 for(let x=519;x<548;x+=8)rect(x,89,6,7,'#eee0d5')
 blob(533,109,7,9,dark);rect(526,108,15,10,dark)
 for(let x=529;x<541;x+=4)rect(x,102,2,15,progress>=6?'#ffcb43':'#877387')
 for(const [x,y] of [[533,42],[346,37],[155,39],...points.slice(0,progress).map(([x,y])=>[x+20,y-25])]){
 rect(x,y-10,2,16,dark);rect(x+2,y-10,12,7,'#f43856');rect(x+2,y-10,11,2,'#ff9074')
 }
 for(let i=0;i<8;i++){
 const x=431+Math.round(17*Math.cos(i*.79)),y=166+Math.round(6*Math.sin(i*.79))
 const h=13+rnd(11)
 rect(x-3,y-h,7,h,'#4e3861');rect(x-2,y-h,4,h-3,progress>=5?'#56f5ff':'#a088bf');rect(x-3,y-h,7,2,'#eee2ff')
 }
 for(let j=0;j<12;j++){
 let a=j*6.28/12
 blob(245+Math.round(10*Math.cos(a)),210+Math.round(4*Math.sin(a)),2,2,'#66536a')
 }
}

